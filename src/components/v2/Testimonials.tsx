// Landing v2 copy of components/Testimonials.tsx. Edit freely: the live landing page does not use this file.
import { fontHeading, fontMedium, fontRegular, fontSemi } from "../../fonts";

type Note = {
  name: string;
  initials: string;
  color: string;
  role: string;
  course: string;
  quote: string;
  /** Part of the quote to mark with the yellow pen. Must appear in the quote exactly. */
  highlight: string;
  /** Optional photo, e.g. "/people/omar.jpg". Initials show when there is none. */
  photo?: string;
  featured?: boolean;
};

// PLACEHOLDER CONTENT: swap in real quotes, names, photos and courses before launch.
const notes: Note[] = [
  {
    name: "Omar Al-Harbi",
    initials: "OH",
    color: "#39aeeb",
    role: "Data Analyst",
    course: "AI Foundations for Everyone",
    quote: "The personalized learning path told me exactly what to study next. I finished my AI certification in half the time I expected and felt supported throughout.",
    highlight: "finished my AI certification in half the time I expected",
    featured: true,
  },
  {
    name: "Jessica Smith",
    initials: "JS",
    color: "#0f5242",
    role: "Senior Developer",
    course: "Modern Web Apps with React",
    quote: "Thkee revolutionized my education! Engaging live classes, knowledgeable teachers, and interactive sessions simplified tough subjects. I strongly endorse this service!",
    highlight: "simplified tough subjects",
  },
  {
    name: "Layla Hassan",
    initials: "LH",
    color: "#ef4444",
    role: "Product Manager",
    course: "Agile Project Management",
    quote: "Short, bite-sized classes fit around my work schedule perfectly. The live Q&A sessions with instructors made every concept stick.",
    highlight: "fit around my work schedule perfectly",
  },
  {
    name: "Daniel Okafor",
    initials: "DO",
    color: "#f59e0c",
    role: "Instructor",
    course: "Teaching Online with Live Classes",
    quote: "As an instructor, the live studio tools are fantastic. Polls, whiteboards, and automatic recordings let me focus on teaching instead of logistics.",
    highlight: "focus on teaching instead of logistics",
  },
  {
    name: "Thomas Greene",
    initials: "TG",
    color: "#906e24",
    role: "Graphic Designer",
    course: "Color Theory 101",
    quote: "Thkee elevated my studies! The engaging live lessons, skilled educators, and interactive discussions made learning complex topics a breeze. Highly suggest it!",
    highlight: "made learning complex topics a breeze",
  },
  {
    name: "Ava Lee",
    initials: "AL",
    color: "#00b388",
    role: "Content Strategist",
    course: "Digital Marketing Essentials",
    quote: "Thkee enhanced my learning experience! The dynamic live sessions, expert tutors, and interactive format clarified difficult concepts. I highly recommend it!",
    highlight: "clarified difficult concepts",
  },
];

// Splits the quote around the highlighted phrase so only that part gets the pen mark.
function Quote({ text, highlight }: { text: string; highlight: string }) {
  const at = text.indexOf(highlight);
  if (at < 0) return <>“{text}”</>;
  return (
    <>
      “{text.slice(0, at)}
      <mark className="mark-pen text-inherit">{highlight}</mark>
      {text.slice(at + highlight.length)}”
    </>
  );
}

function Person({ note }: { note: Note }) {
  return (
    <div className="flex items-center gap-3">
      {note.photo ? (
        <img src={note.photo} alt="" className="size-10 shrink-0 rounded-full object-cover" />
      ) : (
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-full text-13 text-white ${fontSemi}`} style={{ backgroundColor: note.color }}>
          {note.initials}
        </span>
      )}
      <div className="min-w-0">
        <p className={`m-0 text-sm text-slate-900 ${fontSemi}`}>{note.name}</p>
        <p className={`m-0 text-13 text-slate-500 ${fontRegular}`}>{note.role}</p>
      </div>
    </div>
  );
}

export default function Testimonials() {
  return (
    <section className="w-full bg-slate-25 px-4 py-16 md:px-8 xl:py-24">
      <div className="mx-auto w-full max-w-330">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 className={`m-0 text-34 leading-tight tracking-tight text-slate-900 md:text-44 ${fontHeading}`}>Students on Thkee</h2>
          <p className={`m-0 max-w-90 text-base leading-6.5 text-slate-500 ${fontRegular}`}>Notes from people learning and teaching here, in their own words.</p>
        </div>

        <div className="mt-10 columns-1 gap-5 md:columns-2 lg:columns-3">
          {notes.map((n) => (
            <figure
              key={n.name}
              className={`m-0 mb-5 break-inside-avoid rounded-2xl border p-6 ${n.featured ? "border-secondary-200 bg-secondary-50 sm:p-8" : "border-slate-200 bg-white"}`}
            >
              <p className={`m-0 text-xs text-slate-400 ${fontMedium}`}>
                Took <span className="text-slate-600">{n.course}</span>
              </p>
              <blockquote className={`m-0 mt-3 text-slate-800 ${n.featured ? `text-xl leading-8 sm:text-22 sm:leading-9 ${fontMedium}` : `text-15 leading-6.5 ${fontRegular}`}`}>
                <Quote text={n.quote} highlight={n.highlight} />
              </blockquote>
              <figcaption className={n.featured ? "mt-8" : "mt-5"}>
                <Person note={n} />
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
