"use client";

const TECH_STACK = [
  "React",
  "Next.js",
  "FastAPI",
  "LangChain",
  "LangGraph",
  "ChromaDB",
  "Groq",
  "TypeScript",
  "Tailwind CSS",
];

export default function TechMarquee({ isOpen }: { isOpen: boolean }) {
  return (
    <footer className="tech-strip" inert={isOpen} aria-label="Built with">
      <div className="flex w-max animate-marquee">
        {[0, 1].map(copy => (
          <ul key={copy} aria-hidden={copy === 1}>
            {TECH_STACK.map(tech => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        ))}
      </div>
    </footer>
  );
}
