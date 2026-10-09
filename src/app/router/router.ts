import { createBrowserRouter } from "react-router";
import { store } from "../providers/store";
import { syncNavigation } from "./navigationSync";
import { routes } from "./routes";

export const router = createBrowserRouter(routes);

syncNavigation(router, store);
