# DeepFellow Software Framework.
# Copyright © 2026 Simplito sp. z o.o.
#
# This file is part of the DeepFellow Software Framework (https://deepfellow.ai).
# This software is Licensed under the DeepFellow Free License.
#
# See the License for the specific language governing permissions and
# limitations under the License.

"""Custom loggers."""

import logging

from opentelemetry._logs import set_logger_provider
from opentelemetry.exporter.otlp.proto.grpc._log_exporter import OTLPLogExporter
from opentelemetry.sdk._logs import LoggerProvider, LoggingHandler
from opentelemetry.sdk._logs.export import BatchLogRecordProcessor
from opentelemetry.sdk.resources import Resource

from server.config import load_config

# uvicorn_logger is created to print out the logs in the terminal
# when running the server with `uvicorn server.main:app ...`
uvicorn_logger = logging.getLogger("uvicorn.error")

_otel_handler: logging.Handler | None = None


def _get_otel_handler() -> logging.Handler:
    global _otel_handler
    if _otel_handler is None:
        config = load_config()
        resource = Resource(attributes={"service.name": "df-infra"})

        logger_provider = LoggerProvider(resource=resource)
        set_logger_provider(logger_provider)

        exporter = OTLPLogExporter(endpoint=config.otel_exporter_otlp_endpoint, insecure=True)
        logger_provider.add_log_record_processor(BatchLogRecordProcessor(exporter))

        _otel_handler = LoggingHandler(level=logging.NOTSET, logger_provider=logger_provider)
    return _otel_handler


def get_logger(module: str) -> logging.Logger:
    """Get a logger for a module.

    This logger is the default logger of the DeepFellow Server.
    """
    logger = logging.getLogger(module)

    handler = _get_otel_handler()
    if handler not in logger.handlers:
        logger.addHandler(handler)

    return logger
