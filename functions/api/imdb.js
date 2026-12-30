
export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const query = (url.searchParams.get("q") || "").trim();

  // Validate search query
  if (query.length < 2 || query.length > 100) {
    return Response.json(
      { error: "Query must be between 2 and 100 characters." },
      { status: 400 }
    );
  }

  try {
    const imdbURL =
      "https://v3.sg.media-imdb.com/suggestion/titles/x/" +
      encodeURIComponent(query) +
      ".json";

    const upstream = await fetch(imdbURL, {
      headers: {
        "Accept": "application/json"
      }
    });

    if (!upstream.ok) {
      return Response.json(
        { error: "IMDb upstream request failed." },
        { status: upstream.status }
      );
    }

    const data = await upstream.json();

    return Response.json(data, {
      headers: {
        "Cache-Control": "public, max-age=30"
      }
    });

  } catch (error) {
    return Response.json(
      {
        error: "Unable to connect to IMDb.",
        details: error.message
      },
      { status: 502 }
    );
  }
}
