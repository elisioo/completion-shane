import { portfolio } from "./portfolioData";
import "./process-comic.css";

const chapters = [
  {
    title: "Venipuncture", folder: "process/venipuncture", page: 5, color: "#b03168",
    captions: ["Positioning the arm", "Applying the tourniquet", "Cleaning the site", "Needle insertion", "Aftercare and giving tokens"],
  },
  {
    title: "Microcontainer & Capillet", folder: "process/microcontainer", page: 29, color: "#894163",
    captions: ["Patient identification and site preparation", "Lancet puncture and disposal", "Collecting the sample", "Applying pressure and labeling the specimen", "Aftercare and giving tokens"],
  },
  {
    title: "Butterfly", folder: "process/butterfly", page: 36, color: "#a03e60",
    captions: ["Preparing the patient and collection set", "Positioning the butterfly needle", "Collecting the tubes", "Needle disposal, pressure and labeling", "Aftercare and giving tokens"],
  },
  {
    title: "ETS", folder: "portfolio/ets", page: 43, color: "#843e62",
    captions: ["Preparing the patient and equipment", "Venous puncture", "Tube collection", "Completing the draw and labeling", "Aftercare and giving tokens"],
  },
  {
    title: "Blood Smear", folder: "portfolio/blood-smear", page: 53, color: "#97365b",
    captions: ["Prepared smear slides", "A closer look at one smear", "Smears on the work surface", "Finished slides side by side"],
  },
];

export default function ProcessComic() {
  return (
    <section id="procedures" className="process-comic" aria-label="Procedure comic">
      {chapters.map(({ title, folder, page, color, captions }, chapter) => (
        <article key={folder} className="comic-chapter" style={{ "--chapter-color": color }}>
          <header className="comic-heading">
            <small>Chapter {["I", "II", "III", "IV", "V"][chapter]}</small>
            <h2>{title}</h2>
            <a href={portfolio.pdf + "#page=" + page} target="_blank" rel="noreferrer">Portfolio p. {page} ↗</a>
          </header>
          <ol className="comic-spread">
            {captions.map((caption, index) => (
              <li key={caption}>
                <figure>
                  <img src={`/photos/${folder}/${String(index + 1).padStart(2, "0")}.webp`} alt="" loading="lazy" />
                  <figcaption>
                    <small>{page === 53 ? "View" : "Step"} {index + 1}</small>
                    {caption}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ol>
        </article>
      ))}
    </section>
  );
}
