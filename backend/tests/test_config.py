from app.core.config import Settings


def test_settings_parse_comma_separated_cors_origins(monkeypatch) -> None:
    monkeypatch.setenv("CORS_ORIGINS", "http://localhost:3000,http://localhost")
    settings = Settings()

    assert settings.cors_origins == ["http://localhost:3000", "http://localhost"]


def test_settings_treat_empty_optional_values_as_none(monkeypatch) -> None:
    monkeypatch.setenv("LLM_INPUT_PRICE_PER_1K_TOKENS", "")
    monkeypatch.setenv("LLM_OUTPUT_PRICE_PER_1K_TOKENS", "")
    monkeypatch.setenv("LOG_FILE_PATH", "")
    settings = Settings()

    assert settings.llm_input_price_per_1k_tokens is None
    assert settings.llm_output_price_per_1k_tokens is None
    assert settings.log_file_path is None
