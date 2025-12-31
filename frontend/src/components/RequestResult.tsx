import { Alert, Button, Text, Loader } from "@mantine/core";
import type { ParsedResult, ResponseType } from "../shared/types";

interface RequestResultProps extends ResponseType {
  onRetry?: () => void;
}

export default function RequestResult({
  status,
  onRetry,
  result,
}: RequestResultProps) {
  const parsedResult: null | ParsedResult = result ? JSON.parse(result) : null;

  if (status === "PENDING" || status === "IN_PROGRESS") {
    return (
      <Alert
        color="blue"
        title="Запрос обрабатывается"
        icon={<Loader size="sm" />}
      >
        <Text size="sm">Подождите, идет обработка...</Text>
      </Alert>
    );
  }

  const retryButton = (
    <Button variant="light" onClick={onRetry}>
      {status === "FAILED" ? "Попробовать снова" : "Повторить"}
    </Button>
  );

  if (status === "FAILED") {
    return (
      <>
        <Alert color="red" title="Ошибка">
          <Text size="sm">{"Произошла ошибка. Попробуйте снова."}</Text>
        </Alert>
        {retryButton}
      </>
    );
  }

  return (
    <>
      <Alert color="green" title="Готово">
        <Text size="sm">
          {parsedResult?.output_text || "Запрос успешно выполнен."}
        </Text>
      </Alert>
      {retryButton}
    </>
  );
}
