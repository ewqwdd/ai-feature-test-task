import { useEffect, useState } from "react";
import "./App.css";
import "@mantine/core/styles.css";
import { MantineProvider } from "@mantine/core";
import AnalyzeForm from "./components/AnalyzeForm";
import type { AnalyzePersonPayload, ResponseType } from "./shared/types";
import { api } from "./shared/api";
import RequestResult from "./components/RequestResult";
import { notifications, Notifications } from "@mantine/notifications";

function App() {
  const [requestData, setRequestData] = useState<ResponseType | null>(null);

  const handleSubmit = (data: AnalyzePersonPayload) => {
    return api
      .post("/analyze", { ...data, age: parseInt(data.age) })
      .then((response) => {
        setRequestData(response.data);
      })
      .catch(() => {
        notifications.show({
          title: "Ошибка",
          message: "Попробуйте снова",
        });
      });
  };

  // Для демо просто поллинг через таймауты,
  // В реально проекте лучше реализовать через Webscokets или event-stream
  useEffect(() => {
    if (
      !requestData?.requestId ||
      !["PENDING", "IN_PROGRESS"].includes(requestData?.status || "")
    )
      return;

    const interval = setInterval(() => {
      api
        .get<ResponseType>(`/analyze/${requestData.requestId}`)
        .then((response) => {
          setRequestData(response.data);
        })
        .catch(() => {
          setRequestData(null);
          notifications.show({
            title: "Ошибка",
            message: "Попробуйте снова",
          });
        });
    }, 5000);

    return () => clearInterval(interval);
  }, [requestData]);

  return (
    <>
      <MantineProvider>
        <Notifications position="top-right" />
        <AnalyzeForm
          onSubmit={handleSubmit}
          disabled={!!requestData?.requestId}
        />
        {requestData && (
          <RequestResult
            {...requestData}
            onRetry={() => setRequestData(null)}
          />
        )}
      </MantineProvider>
    </>
  );
}

export default App;
