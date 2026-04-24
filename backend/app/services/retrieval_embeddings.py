from __future__ import annotations

from sklearn.feature_extraction.text import TfidfVectorizer

EMBEDDING_PIPELINE_NAME = "tfidf_dense_v1"


def build_retrieval_embedding_pipeline(random_state: int = 42) -> TfidfVectorizer:
    _ = random_state
    return TfidfVectorizer(
        ngram_range=(1, 2),
        min_df=3,
        max_features=1024,
        sublinear_tf=True,
        norm="l2",
    )
