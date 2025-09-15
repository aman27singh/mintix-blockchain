import Head from "next/head";
import App from "../src/App";

export default function Home() {
  return (
    <>
      <Head>
        <title>Mintix</title>
        <meta
          name="description"
          content="Fair queue-based train ticket booking using blockchain technology"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <App />
    </>
  );
}
