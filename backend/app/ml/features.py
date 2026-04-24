from __future__ import annotations

import re

import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin

TEXT_COLUMN = "inbound_text_clean"
EXPLICIT_URGENCY_REGEX = re.compile(r"\b(urgent|asap|immediately|right now|emergency)\b")


class SimpleTextFeatures(BaseEstimator, TransformerMixin):
    def __init__(self, text_column: str = TEXT_COLUMN):
        self.text_column = text_column

    def fit(self, X: pd.DataFrame, y: pd.Series | None = None) -> "SimpleTextFeatures":
        return self

    def transform(self, X: pd.DataFrame) -> np.ndarray:
        if isinstance(X, pd.DataFrame):
            texts = X[self.text_column].fillna("").astype(str)
        elif isinstance(X, pd.Series):
            texts = X.fillna("").astype(str)
        else:
            texts = pd.Series(X.ravel()).fillna("").astype(str)

        features = []
        for text in texts:
            tokens = text.split()
            features.append(
                [
                    float(len(text)),
                    float(len(tokens)),
                    float(text.count("!")),
                    float(bool(EXPLICIT_URGENCY_REGEX.search(text))),
                ]
            )
        return np.asarray(features, dtype=np.float64)

    def get_feature_names_out(self, input_features: list[str] | None = None) -> np.ndarray:
        return np.asarray(
            [
                "text_length_chars",
                "word_count",
                "exclamation_count",
                "explicit_urgency_keyword_flag",
            ],
            dtype=object,
        )
