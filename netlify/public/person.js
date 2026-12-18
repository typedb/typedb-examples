// Runs in the browser. netlify.toml rewrites /people/<name> to this page, so the name comes from the path.
const name = decodeURIComponent(location.pathname.split("/")[2] ?? "");

const res = await fetch(`/api/people/${encodeURIComponent(name)}`);
const body = await res.json();

if (!res.ok) {
  const pre = document.getElementById("error");
  pre.textContent = body.error;
  pre.hidden = false;
} else {
  document.title = `${body.name} · TypeDB on Netlify`;
  document.getElementById("name").textContent = body.name;
  if (body.createdAt) document.getElementById("joined").textContent = `Joined ${body.createdAt.slice(0, 10)}`;
  const topics = body.topics.map((t) => {
    const li = document.createElement("li");
    li.textContent = t.name;
    return li;
  });
  if (topics.length === 0) {
    const li = document.createElement("li");
    li.className = "muted";
    li.textContent = "No interests yet.";
    topics.push(li);
  }
  document.getElementById("topics").replaceChildren(...topics);
}
