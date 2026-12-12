"use client";
import { useState as state, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  X,
  Menu,
  ArrowDown,
  ArrowUp,
  Plus,
  Trash2,
} from "lucide-react";
const sample = [
  ["After Hours", "Editorial", 2, 1, 18],
  ["Drift", "Travel", 3015510],
  ["Two of Us", "Wedding", 6, 8, 7],
  ["In Motion", "Dance", 2795749],
  ["The Long Way", "Landscape", 5, 9],
  ["Frequency", "Live music", 13, 14],
].map(([title, category, i, ...rest]) => ({
  title: String(title),
  category: String(category),
  cover: "/" + i + ".webp",
  photos: rest.map((n) => "/" + n + ".webp"),
  film: Number(i) > 100 ? "/" + i + ".mp4" : "",
  live: true,
  year: "2026",
  description: "",
}));
const initial = {
  name: "Ember Frame",
  location: "Colombo, Sri Lanka",
  bio: "We’re a photography and film studio based in Colombo. We work with couples, artists and brands, from the quiet minutes before a ceremony to the last song of a live set.",
  email: "",
  instagram: "",
  phone: "",
  portrait: "/11.webp",
  reel: "/reel.mp4",
  projects: sample,
};
type Project = (typeof sample)[number];
const pad = (i: number) => String(i).padStart(2, "0");
async function api(a = "", v?: any) {
  const res = await fetch(
    "/api?a=" + a,
    v === undefined
      ? { cache: "no-store" }
      : {
          method: "POST",
          headers: { "x-studio": "1" },
          body: v instanceof File ? v : JSON.stringify(v),
        },
  );
  const data: any = await res.json();
  if (!res.ok) throw Error(data.error);
  return data;
}
function Logo({ name }: { name: string }) {
  return (
    <a href="/" className="logo">
      <img src="/favicon.svg" alt="" />
      {name}
    </a>
  );
}
function HeroVideo({ src, poster }: { src: string; poster: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = state(false);
  const [failed, setFailed] = state(false);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (preference.matches) video.current?.pause();
      else video.current?.play().catch(() => setPlaying(false));
    };
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, [src]);
  return <>
    <img className="background" src={poster} alt="" />
    {!failed && <video
      ref={video}
      className="background hero-video"
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden="true"
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onError={() => { setFailed(true); setPlaying(false); }}
    />}
    {!failed && <button className="video-toggle" aria-label={playing ? "Pause background video" : "Play background video"} onClick={() => {
      if (playing) video.current?.pause();
      else video.current?.play().catch(() => setPlaying(false));
    }}>{playing ? <Pause size={14} /> : <Play size={14} />}<span>{playing ? "Pause" : "Play"} motion</span></button>}
  </>;
}
function ProjectPreview({ project }: { project: Project }) {
  const thumb = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = state(false);
  const [failed, setFailed] = state(false);
  function start() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.current?.play().catch(() => setPlaying(false));
  }
  function stop() {
    if (video.current) {
      video.current.pause();
      video.current.currentTime = 0;
    }
    setPlaying(false);
  }
  useEffect(() => {
    const card = thumb.current?.closest("button");
    if (!card || !project.film) return;
    const enter = (event: PointerEvent) => { if (event.pointerType === "mouse") start(); };
    card.addEventListener("pointerenter", enter);
    card.addEventListener("pointerleave", stop);
    card.addEventListener("focus", start);
    card.addEventListener("blur", stop);
    return () => {
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("pointerleave", stop);
      card.removeEventListener("focus", start);
      card.removeEventListener("blur", stop);
    };
  }, [project.film]);
  return <div ref={thumb} className={"thumb" + (playing ? " preview-playing" : "")}>
    <img loading="lazy" src={project.cover} alt={project.title} />
    {project.film && !failed && <video
      ref={video}
      className="card-video"
      src={project.film}
      poster={project.cover}
      muted loop playsInline preload="none"
      aria-hidden="true"
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onError={() => { setFailed(true); setPlaying(false); }}
    />}
    {project.film && <b><Play fill="white" /></b>}
  </div>;
}
export default function Home() {
  const heroRef = useRef<HTMLElement>(null);
  const [d, set] = state(initial),
    [auth, user] = state<any>(null),
    [admin, A] = state(false),
    [idx, I] = state(0),
    [filter, F] = state("All"),
    [menu, M] = state(false),
    [modal, B] = state<any>(null),
    [status, S] = state(""),
    [error, E] = state("");
  useEffect(() => {
    A(location.pathname.startsWith("/admin"));
    api()
      .then((r) => {
        user(r);
        if (r.data) set(r.data);
      })
      .catch(() => E("Could not load portfolio. Refresh to retry."));
  }, []);
  useEffect(() => {
    document.title = d.name + " — Photography & Film";
  }, [d.name]);
  useEffect(() => {
    if (admin) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll(".section, .work-chapter, .project").forEach((el) => observer.observe(el));
    document.documentElement.classList.add("motion-ready");
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("motion-ready");
    };
  }, [admin, filter, d.projects]);
  useEffect(() => {
    document.body.style.overflow = modal ? "hidden" : "";
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") B(null);
      if (modal?.p && e.key.startsWith("Arrow"))
        change(e.key === "ArrowRight" ? 1 : -1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [modal]);
  const projects = d.projects.filter((p) => p.live),
    slides = projects.slice(0, 3),
    hero = slides[idx] || slides[0],
    words = d.name.split(" "),
    type = (p: Project) => (p.film ? "Film" : "Photography");
  function change(n: number) {
    B({
      ...modal,
      i:
        (modal.i + n + modal.p.photos.length + 1) % (modal.p.photos.length + 1),
    });
  }
  if (admin) return <Dashboard {...{ auth, d, set, error }} />;
  return (
    <>
      <header>
        <Logo name={d.name} />
        <nav className={menu ? "open" : ""}>
          {["Home", "Work", "Studio", "Contact"].map((x) => (
            <a onClick={() => M(false)} key={x} href={"#" + x}>
              {x}
            </a>
          ))}
        </nav>
        <a className="pill" href="#Contact">
          Let's talk <ArrowUpRight size={17} />
        </a>
        <button className="mobile" aria-label="Menu" onClick={() => M(!menu)}>
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      <main id="Home">
        <section className="hero" ref={heroRef} onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const rect = e.currentTarget.getBoundingClientRect();
          heroRef.current?.style.setProperty("--mx", `${(e.clientX - rect.left) / rect.width * 100}%`);
          heroRef.current?.style.setProperty("--my", `${(e.clientY - rect.top) / rect.height * 100}%`);
        }}>
          <HeroVideo key={hero?.film || d.reel || "/reel.mp4"} src={hero?.film || d.reel || "/reel.mp4"} poster={hero?.cover || d.portrait} />
          <div className="shade" />
          <div className="hero-grid" aria-hidden="true" />
          <div className="orbital" aria-hidden="true"><span /><span /><span /></div>
          <div className="hero-coordinate" aria-hidden="true">06°55′ N / 79°51′ E <span>COLOMBO · SRI LANKA</span></div>
          <div className="intro">
            <small>
              <i /> Photography &amp; Film
            </small>
            <h1
              style={
                d.name.length > 12
                  ? { fontSize: "min(10vw,12vh)", overflowWrap: "anywhere" }
                  : {}
              }
            >
              {words[0]}
              {words.length > 1 && <br />}
              {words.slice(1).join(" ")}
              <em>.</em>
            </h1>
            <p className="hero-caption">Human stories. A different dimension.</p>
            {d.reel && (
              <button className="watch" onClick={() => B({ film: d.reel })}>
                <b>
                  <Play fill="currentColor" size={17} />
                </b>
                Watch showreel
              </button>
            )}
          </div>
          <div className="frame-label" aria-live="polite"><span>IN THE FRAME / {pad(idx + 1)}</span><strong>{hero?.title || d.name}</strong><span>{hero?.category} / {hero?.year}</span></div>
          <div className="base">
            <a href="#Work">
              <ArrowDown size={18} /> Scroll to explore
            </a>
            {slides.length > 1 && (
              <div className="arrows">
                <span>
                  {pad(idx + 1)}{" "}
                  <u
                    style={{
                      background:
                        "linear-gradient(to right,var(--o) " +
                        ((idx + 1) * 100) / slides.length +
                        "%,#aaa6 0)",
                    }}
                  />{" "}
                  <span>{pad(slides.length)}</span>
                </span>
                {[-1, 1].map((n) => (
                  <button
                    aria-label={n === 1 ? "Next slide" : "Previous slide"}
                    key={n}
                    onClick={() => I((idx + n + slides.length) % slides.length)}
                  >
                    {n === 1 ? <ArrowRight /> : <ArrowLeft />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
        <div className="signal-strip" aria-hidden="true"><span><i /> LIGHT. MOTION. EMOTION.</span><span>INDEPENDENT VISUAL STUDIO</span><span>EST. COLOMBO / AVAILABLE WORLDWIDE <ArrowUpRight size={15} /></span></div>
        {error}
        <section id="Work" className="section">
          <div className="row">
            <h2>
              Selected work<em>.</em>
            </h2>
            <div className="filters">
              {["All", "Photography", "Film"].map((t) => (
                <button
                  key={t}
                  className={filter === t ? "active" : ""}
                  onClick={() => F(t)}
                >
                  {t === "Film" ? "Videography" : t}
                </button>
              ))}
            </div>
          </div>
          {["Photography", "Film"].filter((kind) => filter === "All" || filter === kind).map((kind) => (
          <div className="work-chapter" key={kind}>
            <div className="chapter-heading">
              <div><small><i /> CHAPTER {kind === "Film" ? "02" : "01"}</small><h3>{kind === "Film" ? "Videography" : "Photography"}<em>.</em></h3></div>
              <p>{kind === "Film" ? "Stories that move. Frames that stay." : "A moment, held forever."}</p>
            </div>
            <div className="grid">
            {projects
              .filter((p) => type(p) === kind)
              .map((p, j) => (
                <button
                  className="project"
                  style={{ "--reveal-delay": `${(j % 2) * 140}ms` } as import("react").CSSProperties}
                  key={p.title + j}
                  onClick={() => B({ p, i: 0, film: p.film })}
                >
                  <ProjectPreview project={p} />
                  <div className="row">
                    <h3>{p.title}</h3>
                    <ArrowUpRight />
                  </div>
                  <small>
                    {p.category} · {type(p)} · {p.year}
                  </small>
                </button>
              ))}
            </div>
            {!projects.some((p) => type(p) === kind) && <p>New work coming soon.</p>}
          </div>
          ))}
        </section>
        <section className="section grid" id="Studio">
          <img src={d.portrait} alt="Studio" />
          <div>
            <small>
              <i />
              {d.location}
            </small>
            <h2>
              The studio<em>.</em>
            </h2>
            <p>{d.bio}</p>
            <a className="pill" href="#Contact">
              Get in touch <ArrowUpRight />
            </a>
          </div>
        </section>
        <section id="Contact" className="section grid">
          <div>
            <small>
              <i />
              Bookings & enquiries
            </small>
            <h2>
              Let's talk<em>.</em>
            </h2>
            {d.email && (
              <p>
                <a href={"mailto:" + d.email}>{d.email}</a>
              </p>
            )}
            {d.instagram && (
              <a href={"https://instagram.com/" + d.instagram.replace("@", "")}>
                Instagram ↗　
              </a>
            )}
            {d.phone && (
              <a href={"https://wa.me/" + d.phone.replace(/\D/g, "")}>
                WhatsApp ↗
              </a>
            )}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              let form = e.currentTarget;
              S("Sending…");
              try {
                await api("contact", Object.fromEntries(new FormData(form)));
                S("Thank you! Your enquiry has been received.");
                form.reset();
              } catch {
                S("Check your details and try again.");
              }
            }}
          >
            <input
              placeholder="Your name"
              aria-label="Your name"
              required
              name="name"
              maxLength={100}
            />
            <input
              placeholder="Email address"
              aria-label="Email"
              type="email"
              required
              name="email"
            />
            <select name="service" aria-label="Service">
              <option>Photography & Film</option>
              <option>Photography</option>
              <option>Film</option>
            </select>
            <textarea
              required
              name="message"
              placeholder="Tell us about your project, date and location"
              aria-label="Project details"
              maxLength={3000}
            />
            <button disabled={status === "Sending…"} className="pill hot">
              Send enquiry <ArrowUpRight />
            </button>
            <p role="status">{status}</p>
          </form>
        </section>
      </main>
      <footer className="row">
        <Logo name={d.name} />
        <a href="/admin">Studio admin</a>
        <a href="#Home">Back to top ↑</a>
      </footer>
      {modal && (
        <div className="overlay" role="dialog" aria-modal="true">
          <button
            autoFocus
            className="close"
            aria-label="Close"
            onClick={() => B(null)}
          >
            <X />
          </button>
          {modal.film ? (
            <video autoPlay controls playsInline src={modal.film} />
          ) : (
            <img
              src={[modal.p.cover, ...modal.p.photos][modal.i]}
              alt={modal.p.title}
            />
          )}
          {modal.p && (
            <div>
              <div className="row">
                <h3>
                  {modal.p.title} · {modal.p.year}
                </h3>
                {!modal.film && modal.p.photos.length > 0 && (
                  <div className="arrows">
                    <button
                      aria-label="Previous image"
                      onClick={() => change(-1)}
                    >
                      <ArrowLeft />
                    </button>
                    {modal.i + 1}/{modal.p.photos.length + 1}
                    <button aria-label="Next image" onClick={() => change(1)}>
                      <ArrowRight />
                    </button>
                  </div>
                )}
              </div>
              <p>{modal.p.description}</p>
            </div>
          )}
        </div>
      )}
    </>
  );
}
function Dashboard({ auth, d, set, error }: any) {
  const [tab, T] = state("Projects"),
    [edit, J] = state(-1),
    [msg, N] = state(""),
    [busy, W] = state(false),
    [mail, L] = state<any[]>([]),
    [next, C] = state(null);
  useEffect(() => {
    const t = new URLSearchParams(location.search).get("tab");
    if (t) {
      T(t);
      if (t === "Enquiries") inbox();
    }
  }, []);
  const all: Project[] = d.projects,
    p = all[edit];
  async function run(fn: () => Promise<any>, done = "") {
    N("");
    W(true);
    try {
      await fn();
      N(done);
    } catch (e: any) {
      N(e.message || "Please try again.");
    } finally {
      W(false);
    }
  }
  function save(data: any) {
    run(async () => {
      await api("save", data);
      set(data);
      J(-1);
    }, "Changes saved.");
  }
  function inbox(cursor = null) {
    run(async () => {
      const r = await api("inbox", { cursor });
      L([...(cursor ? mail : []), ...r.items]);
      C(r.cursor);
    });
  }
  function patch(obj: any) {
    set(
      p
        ? {
            ...d,
            projects: all.map((q, i) => (i === edit ? { ...p, ...obj } : q)),
          }
        : { ...d, ...obj },
    );
  }
  function field(label: string, k: string, area = false) {
    const props = {
      value: ((p || d) as any)[k],
      maxLength: k === "name" ? 24 : area ? 2000 : 120,
      onChange: (e: any) => patch({ [k]: e.target.value }),
    };
    return (
      <label>
        {label}
        {area ? <textarea {...props} /> : <input {...props} />}
      </label>
    );
  }
  function upload(label: string, k: string, video = false) {
    const many = k === "photos",
      value = ((p || d) as any)[k];
    return (
      <div>
        <label>
          {label}
          <input
            type="file"
            multiple={many}
            accept={
              video ? "video/mp4,video/webm" : "image/jpeg,image/webp,image/png"
            }
            onChange={(e) => {
              const files = Array.from(e.target.files || []);
              if (!files.length) return;
              run(async () => {
                const urls = [];
                for (const f of files) {
                  if (f.size > 80000000)
                    throw Error("Maximum file size is 80 MB.");
                  urls.push(await api("upload", f));
                }
                patch({ [k]: many ? [...value, ...urls] : urls[0] });
              }, "Uploaded. Save to apply.");
            }}
          />
        </label>
        {(many ? value : value ? [value] : []).map((url: string, i: number) => (
          <span className="preview" key={i}>
            {video ? (
              <video src={url} controls />
            ) : (
              <img src={url} alt={label} />
            )}
            {(many || video) && (
              <button
                aria-label="Remove"
                onClick={() =>
                  patch({
                    [k]: many
                      ? value.filter((_: any, j: number) => i !== j)
                      : "",
                  })
                }
              >
                <X />
              </button>
            )}
          </span>
        ))}
      </div>
    );
  }
  const valid = p ? p.title.trim() && p.cover : d.name.trim() && d.portrait;
  return (
    <main className="admin">
      <div className="row">
        <Logo name={d.name} />
        <a href="/">View portfolio ↗</a>
      </div>
      <h2>
        Studio admin<em>.</em>
      </h2>
      <div role="status" className="notice">
        {error || (busy ? "Working…" : msg)}
      </div>
      {!auth ? (
        !error && "Loading…"
      ) : (
        <fieldset disabled={busy}>
          <div className="filters">
            {["Projects", "Studio settings", "Enquiries"].map((t) => (
              <button
                key={t}
                className={tab === t ? "active" : ""}
                onClick={() => {
                  if (p || tab === "Studio settings") {
                    if (
                      !confirm("Leave this editor and discard unsaved changes?")
                    )
                      return;
                    location.href = "/admin?tab=" + encodeURIComponent(t);
                    return;
                  }
                  T(t);
                  N("");
                  if (t === "Enquiries") inbox();
                }}
              >
                {t}
              </button>
            ))}
          </div>
          {tab === "Enquiries" ? (
            <>
              {!mail.length && !busy && <p>No enquiries yet.</p>}
              {mail.map((m) => (
                <article key={m.key}>
                  <div className="row">
                    <strong>
                      {m.name} · {m.service}
                    </strong>
                    <button
                      aria-label="Delete enquiry"
                      onClick={() =>
                        confirm("Delete enquiry permanently?") &&
                        run(async () => {
                          await api("delete", { key: m.key });
                          L(mail.filter((x) => x !== m));
                        })
                      }
                    >
                      <Trash2 />
                    </button>
                  </div>
                  <p>{new Date(m.time).toLocaleString()}</p>
                  <p>{m.message}</p>
                  <a
                    className="pill"
                    href={"mailto:" + encodeURIComponent(m.email)}
                  >
                    Reply to {m.email} ↗
                  </a>
                </article>
              ))}
              {next && <button onClick={() => inbox(next)}>Load more</button>}
            </>
          ) : p || tab === "Studio settings" ? (
            <div className="editor">
              {p ? (
                <>
                  {field("Project title", "title")}
                  {field("Category", "category")}
                  {field("Year", "year")}
                  {field("Description", "description", true)}
                  {upload("Cover image", "cover")}
                  {upload(
                    "Film (optional, replaces gallery playback)",
                    "film",
                    true,
                  )}
                  {!p.film && upload("Gallery images", "photos")}
                  <label>
                    <input
                      type="checkbox"
                      checked={p.live}
                      onChange={() => patch({ live: !p.live })}
                    />{" "}
                    Published
                  </label>
                </>
              ) : (
                <>
                  {field("Studio name", "name")}
                  {field("Location", "location")}
                  {field("About the studio", "bio", true)}
                  {field("Contact email", "email")}
                  {field("Instagram handle", "instagram")}
                  {field("WhatsApp number with country code", "phone")}
                  {upload("Studio photo", "portrait")}
                  {upload("Showreel", "reel", true)}
                </>
              )}
              <p>
                JPEG, PNG, WebP, MP4 or WebM. Maximum 80 MB per file. Uploaded
                media can be viewed by anyone with its file link.
              </p>
              <button
                className="pill hot"
                disabled={!valid}
                onClick={() => {
                  if (!p) save({ ...d, name: d.name.trim() });
                  else save(d);
                }}
              >
                Save changes
              </button>{" "}
              <button
                className="pill"
                onClick={() => location.replace("/admin")}
              >
                Cancel
              </button>
            </div>
          ) : (
            <>
              <div className="row">
                <p>
                  {all.filter((q) => q.live).length} published · First three
                  published covers appear on the homepage.
                </p>
                <button
                  className="pill hot"
                  onClick={() => {
                    J(all.length);
                    set({
                      ...d,
                      projects: [
                        ...all,
                        {
                          title: "",
                          category: "",
                          year: String(new Date().getFullYear()),
                          description: "",
                          live: false,
                          cover: "",
                          photos: [],
                          film: "",
                        },
                      ],
                    });
                    N("");
                  }}
                >
                  <Plus /> Add project
                </button>
              </div>
              {all.map((q, i) => (
                <article key={i} className="row">
                  <img src={q.cover} alt="" />
                  <button
                    className="grow"
                    onClick={() => {
                      J(i);
                      N("");
                    }}
                  >
                    {q.title}
                    <br />
                    <small>
                      {q.live ? "Published" : "Draft"} ·{" "}
                      {q.film ? "Film" : "Photo"}
                    </small>
                  </button>
                  {[-1, 1].map((n) => (
                    <button
                      key={n}
                      aria-label={n === 1 ? "Move down" : "Move up"}
                      disabled={!all[i + n]}
                      onClick={() => {
                        const projects = [...all];
                        projects.splice(i, 1);
                        projects.splice(i + n, 0, q);
                        save({ ...d, projects });
                      }}
                    >
                      {n === 1 ? <ArrowDown /> : <ArrowUp />}
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      J(i);
                      N("");
                    }}
                  >
                    Edit
                  </button>
                  <button
                    aria-label="Delete project"
                    onClick={() =>
                      confirm("Remove " + q.title + " from the portfolio?") &&
                      save({ ...d, projects: all.filter((_, j) => i !== j) })
                    }
                  >
                    <Trash2 size={18} />
                  </button>
                </article>
              ))}
            </>
          )}
        </fieldset>
      )}
    </main>
  );
}
