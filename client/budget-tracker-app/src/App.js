import "./App.css";
import Router from "./Router";
import { GoogleOAuthProvider } from "@react-oauth/google";
import ErrorBoundary from "./components/ErrorBoundary";

function App() {
  return (
    <GoogleOAuthProvider clientId={process.env.REACT_APP_GOOGLE_CLIENT_ID}>
      <ErrorBoundary>
        <div className="App">
          <Router />
        </div>
      </ErrorBoundary>
    </GoogleOAuthProvider>
  );
}

export default App;
