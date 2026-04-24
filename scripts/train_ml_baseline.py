from __future__ import annotations

import json
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, clone
from sklearn.compose import ColumnTransformer
from sklearn.dummy import DummyClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import ComplementNB
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import MaxAbsScaler

from app.ml.features import SimpleTextFeatures

DATASET_PATH = Path("data/processed/twcs_support_pairs_v1.csv")
MODEL_ARTIFACT_PATH = Path("artifacts/ml/baseline.joblib")
METADATA_PATH = Path("artifacts/ml/baseline_metadata.json")

TEXT_COLUMN = "inbound_text_clean"
TARGET_COLUMN = "weak_priority_label"
RANDOM_SEED = 42
TRAIN_FRACTION = 0.70
VALIDATION_FRACTION = 0.15
TEST_FRACTION = 0.15
SELECTION_METRIC = "f1_urgent"
POSITIVE_LABEL = "urgent"
NEGATIVE_LABEL = "normal"
LATENCY_SAMPLE_SIZE = 200

def load_dataset(dataset_path: Path) -> pd.DataFrame:
    if not dataset_path.exists():
        raise FileNotFoundError(f"Processed dataset not found: {dataset_path}")

    dataframe = pd.read_csv(dataset_path, usecols=[TEXT_COLUMN, TARGET_COLUMN])
    dataframe[TEXT_COLUMN] = dataframe[TEXT_COLUMN].fillna("").astype(str).str.strip()
    dataframe[TARGET_COLUMN] = dataframe[TARGET_COLUMN].fillna("").astype(str).str.strip()

    dataframe = dataframe[
        dataframe[TEXT_COLUMN].ne("")
        & dataframe[TARGET_COLUMN].isin([NEGATIVE_LABEL, POSITIVE_LABEL])
    ].copy()
    dataframe.reset_index(drop=True, inplace=True)
    return dataframe


def split_dataset(
    dataframe: pd.DataFrame,
) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame, pd.Series, pd.Series, pd.Series]:
    X = dataframe[[TEXT_COLUMN]]
    y = dataframe[TARGET_COLUMN]

    X_train_val, X_test, y_train_val, y_test = train_test_split(
        X,
        y,
        test_size=TEST_FRACTION,
        random_state=RANDOM_SEED,
        stratify=y,
    )

    validation_share_within_train_val = VALIDATION_FRACTION / (TRAIN_FRACTION + VALIDATION_FRACTION)
    X_train, X_validation, y_train, y_validation = train_test_split(
        X_train_val,
        y_train_val,
        test_size=validation_share_within_train_val,
        random_state=RANDOM_SEED,
        stratify=y_train_val,
    )

    return X_train, X_validation, X_test, y_train, y_validation, y_test


def build_preprocessor() -> ColumnTransformer:
    tfidf = TfidfVectorizer(
        ngram_range=(1, 2),
        min_df=5,
        max_features=20_000,
        sublinear_tf=True,
    )

    engineered_features = Pipeline(
        steps=[
            ("stats", SimpleTextFeatures(TEXT_COLUMN)),
            ("scale", MaxAbsScaler()),
        ]
    )

    return ColumnTransformer(
        transformers=[
            ("tfidf", tfidf, TEXT_COLUMN),
            ("engineered", engineered_features, [TEXT_COLUMN]),
        ],
        remainder="drop",
    )


def build_model_registry() -> dict[str, BaseEstimator]:
    return {
        "dummy_classifier": DummyClassifier(strategy="prior"),
        "logistic_regression": LogisticRegression(
            solver="saga",
            max_iter=1000,
            class_weight="balanced",
            random_state=RANDOM_SEED,
        ),
        "complement_nb": ComplementNB(alpha=1.0),
    }


def make_pipeline(model: BaseEstimator) -> Pipeline:
    return Pipeline(
        steps=[
            ("preprocessor", build_preprocessor()),
            ("model", model),
        ]
    )


def measure_single_row_latency_ms(model_pipeline: Pipeline, X_frame: pd.DataFrame) -> float:
    sample = X_frame.sample(
        n=min(LATENCY_SAMPLE_SIZE, len(X_frame)),
        random_state=RANDOM_SEED,
    )

    model_pipeline.predict(sample.iloc[[0]])

    durations = []
    for _, row in sample.iterrows():
        single_row = row.to_frame().T
        start = time.perf_counter()
        model_pipeline.predict(single_row)
        durations.append((time.perf_counter() - start) * 1000)

    return round(float(np.mean(durations)), 6)


def evaluate_model(
    model_pipeline: Pipeline,
    X_frame: pd.DataFrame,
    y_true: pd.Series,
) -> dict[str, Any]:
    y_pred = model_pipeline.predict(X_frame)
    tn, fp, fn, tp = confusion_matrix(
        y_true,
        y_pred,
        labels=[NEGATIVE_LABEL, POSITIVE_LABEL],
    ).ravel()

    return {
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 6),
        "balanced_accuracy": round(float(balanced_accuracy_score(y_true, y_pred)), 6),
        "precision_urgent": round(
            float(precision_score(y_true, y_pred, pos_label=POSITIVE_LABEL, zero_division=0)),
            6,
        ),
        "recall_urgent": round(
            float(recall_score(y_true, y_pred, pos_label=POSITIVE_LABEL, zero_division=0)),
            6,
        ),
        "f1_urgent": round(
            float(f1_score(y_true, y_pred, pos_label=POSITIVE_LABEL, zero_division=0)),
            6,
        ),
        "true_negative": int(tn),
        "false_positive": int(fp),
        "false_negative": int(fn),
        "true_positive": int(tp),
        "predicted_urgent_count": int((y_pred == POSITIVE_LABEL).sum()),
        "cost_usd": 0.0,
    }


def select_best_model(results: list[dict[str, Any]]) -> dict[str, Any]:
    return max(
        results,
        key=lambda item: (
            item["validation_metrics"][SELECTION_METRIC],
            item["validation_metrics"]["recall_urgent"],
            item["validation_metrics"]["balanced_accuracy"],
        ),
    )


def write_metadata(metadata: dict[str, Any], metadata_path: Path) -> None:
    metadata_path.parent.mkdir(parents=True, exist_ok=True)
    metadata_path.write_text(json.dumps(metadata, indent=2), encoding="utf-8")


def main() -> None:
    dataframe = load_dataset(DATASET_PATH)
    X_train, X_validation, X_test, y_train, y_validation, y_test = split_dataset(dataframe)
    X_train_validation = pd.concat([X_train, X_validation], axis=0)
    y_train_validation = pd.concat([y_train, y_validation], axis=0)

    results: list[dict[str, Any]] = []
    registry = build_model_registry()

    for model_name, estimator in registry.items():
        training_pipeline = make_pipeline(clone(estimator))

        fit_start = time.perf_counter()
        training_pipeline.fit(X_train, y_train)
        fit_seconds = round(time.perf_counter() - fit_start, 6)

        validation_metrics = evaluate_model(training_pipeline, X_validation, y_validation)
        validation_metrics["mean_single_prediction_ms"] = measure_single_row_latency_ms(
            training_pipeline,
            X_validation,
        )
        validation_metrics["fit_seconds"] = fit_seconds

        refit_pipeline = make_pipeline(clone(estimator))
        refit_pipeline.fit(X_train_validation, y_train_validation)
        test_metrics = evaluate_model(refit_pipeline, X_test, y_test)
        test_metrics["mean_single_prediction_ms"] = measure_single_row_latency_ms(
            refit_pipeline,
            X_test,
        )

        results.append(
            {
                "model_name": model_name,
                "estimator_class": estimator.__class__.__name__,
                "validation_metrics": validation_metrics,
                "test_metrics": test_metrics,
                "refit_pipeline": refit_pipeline,
            }
        )

    winning_result = select_best_model(results)
    MODEL_ARTIFACT_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(winning_result["refit_pipeline"], MODEL_ARTIFACT_PATH, compress=3)

    serializable_results = []
    for result in results:
        serializable_results.append(
            {
                "model_name": result["model_name"],
                "estimator_class": result["estimator_class"],
                "validation_metrics": result["validation_metrics"],
                "test_metrics": result["test_metrics"],
            }
        )

    metadata = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "dataset_path": str(DATASET_PATH),
        "model_artifact_path": str(MODEL_ARTIFACT_PATH),
        "selection_metric": SELECTION_METRIC,
        "chosen_model": winning_result["model_name"],
        "chosen_estimator_class": winning_result["estimator_class"],
        "target_column": TARGET_COLUMN,
        "text_input_column": TEXT_COLUMN,
        "label_definition": {
            POSITIVE_LABEL: "Weak supervision proxy from the documented urgent-rule matcher.",
            NEGATIVE_LABEL: "Weak supervision proxy for all remaining rows.",
        },
        "feature_engineering": [
            "TF-IDF over inbound_text_clean using unigrams and bigrams.",
            "text_length_chars from inbound_text_clean.",
            "word_count from inbound_text_clean.",
            "exclamation_count from inbound_text_clean.",
            "explicit_urgency_keyword_flag from inbound_text_clean.",
        ],
        "split_strategy": {
            "type": "stratified_train_validation_test_split",
            "random_seed": RANDOM_SEED,
            "train_fraction": TRAIN_FRACTION,
            "validation_fraction": VALIDATION_FRACTION,
            "test_fraction": TEST_FRACTION,
            "train_rows": int(len(X_train)),
            "validation_rows": int(len(X_validation)),
            "test_rows": int(len(X_test)),
            "train_label_counts": y_train.value_counts().to_dict(),
            "validation_label_counts": y_validation.value_counts().to_dict(),
            "test_label_counts": y_test.value_counts().to_dict(),
        },
        "model_results": serializable_results,
        "limitations": [
            "The target is a weak label, not a human-verified priority ground truth.",
            "The explicit_urgency_keyword_flag overlaps with part of the weak-label rule, so some signal leakage is expected.",
            "The model may partly learn the proxy labeling function rather than true business urgency.",
            "The processed dataset is sampled from the top 10 company handles, so it is not globally representative of all support traffic.",
            "The features intentionally stay simple and explainable; this is a baseline, not a final production classifier.",
        ],
        "cost_note": "Classical ML inference cost is effectively zero dollars per request on local infrastructure.",
        "review_note": "Choose the winner by validation urgent F1, then report the refit test metrics honestly.",
    }
    write_metadata(metadata, METADATA_PATH)

    print(f"Saved baseline artifact to {MODEL_ARTIFACT_PATH}")
    print(f"Saved metadata to {METADATA_PATH}")
    print(f"Chosen model: {winning_result['model_name']}")
    print("Validation model comparison:")
    for result in serializable_results:
        metrics = result["validation_metrics"]
        print(
            f"  - {result['model_name']}: "
            f"f1_urgent={metrics['f1_urgent']}, "
            f"precision_urgent={metrics['precision_urgent']}, "
            f"recall_urgent={metrics['recall_urgent']}, "
            f"balanced_accuracy={metrics['balanced_accuracy']}"
        )


if __name__ == "__main__":
    main()
