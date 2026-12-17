import "./App.css";

import { BrowserRouter, Routes, Route } from "react-router-dom";

import Header from "./components/Header";
import Home from "./components/Home";
import Counter from "./components/Counter";
import Timer from "./components/Timer";

import About from "./pages/About";
import Posts from "./pages/Posts";

import { PostsProvider } from "./context/PostsContext";

function App() {
  return (
    <BrowserRouter>
      <div className="app">

        <Header />

        <main className="main-container">

          <Routes>

            <Route
              path="/"
              element={
                <>
                  <section className="app-card">
                    <Home
                      title="Welcome to React Hooks Learning"
                      description="We are learning React concepts."
                    />
                  </section>

                  <PostsProvider>
                    <Posts />
                  </PostsProvider>
                </>
              }
            />

            <Route
              path="/about"
              element={
                <>
                  <About />

                  <section className="app-card">
                    <Counter />
                  </section>

                  <Timer />
                </>
              }
            />

          </Routes>

        </main>

      </div>
    </BrowserRouter>
  );
}

export default App;