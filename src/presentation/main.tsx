import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { Shell } from "./Nav";
import { AboutPage, OriginalPage, TopicsPage } from "./Pages";
import { UiPage } from "./UiPage";
import "./styles.css";

const root = document.querySelector("#root");
if (!root) throw new Error("Missing #root");

const path = window.location.pathname.replace(/\/$/, "") || "/";
const page =
  path === "/ui" ? (
    <UiPage />
  ) : path === "/original" ? (
    <OriginalPage />
  ) : path === "/topics" ? (
    <TopicsPage />
  ) : path === "/about" ? (
    <AboutPage />
  ) : (
    <App />
  );

createRoot(root).render(
  <StrictMode>
    <Shell>{page}</Shell>
  </StrictMode>,
);
