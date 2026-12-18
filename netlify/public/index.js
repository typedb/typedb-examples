// Runs in the browser. It only calls this site's own functions under /api; TypeDB credentials stay in them.
const list = document.getElementById("people");
const form = document.getElementById("add-person");
const formError = document.getElementById("form-error");

async function load() {
  const res = await fetch("/api/people");
  const body = await res.json();
  if (!res.ok) {
    // Show TypeDB's error as it is, e.g. when the database hasn't been set up yet.
    const pre = document.getElementById("error");
    pre.textContent = body.error;
    pre.hidden = false;
    return;
  }

  list.replaceChildren(
    ...body.people.map((p) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = `/people/${encodeURIComponent(p.name)}`;
      a.textContent = p.name;
      const topics = document.createElement("span");
      topics.className = "muted";
      topics.textContent = p.topics.map((t) => t.name).join(", ") || "—";
      li.append(a, topics);
      return li;
    }),
  );

  document.getElementById("topics").replaceChildren(
    ...body.topics.map((t) => {
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.name = "topic";
      box.value = t.name;
      label.append(box, ` ${t.name}`);
      return label;
    }),
  );
  form.hidden = false;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const button = form.querySelector("button");
  button.disabled = true;
  button.textContent = "Saving…";
  formError.textContent = "";
  try {
    const res = await fetch("/api/people", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: data.get("name"), topics: data.getAll("topic") }),
    });
    if (!res.ok) {
      formError.textContent = (await res.json()).error;
      return;
    }
    form.reset();
    await load();
  } finally {
    button.disabled = false;
    button.textContent = "Add";
  }
});

load();
