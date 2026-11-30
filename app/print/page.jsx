import { albums, portfolio } from "../portfolioData";
import PrintActions from "./PrintActions";
import "./print.css";

export const metadata = { title: "SUN SHANE | Print Edition" };
const pad = (n) => String(n).padStart(2, "0");
const total = albums.length + 3;

function PageMark({ number, label }) {
  return <div className="folio-mark"><span>SUN SHANE / {label}</span><span>{pad(number)} / {pad(total)}</span></div>;
}
function PageFoot({ label = "Hematology / Completion portfolio" }) {
  return <div className="folio-foot"><span>{label}</span><span>FOLIO. / VOL. 01</span></div>;
}
function Photo({ photo, index }) {
  return <figure className={`folio-card folio-card-${index + 1}`}>
    <div className="folio-card-image">
      <img src={photo.src} alt={photo.caption} style={{ objectPosition: photo.position, transformOrigin: photo.position, transform: `scale(${photo.scale})` }} />
    </div>
    <figcaption><span>{photo.caption}</span><small>{pad(index + 1)}</small></figcaption>
  </figure>;
}
function BookSpread({ album, index }) {
  return <div className="folio-spread">
    <div className="folio-spread-cover" aria-hidden="true"><span>FILE {pad(index + 1)}</span><strong>Folio.</strong></div>
    <div className="folio-spread-paper" aria-hidden="true" />
    <div className="folio-spread-spine" aria-hidden="true" />
    <div className="folio-spread-cards">
      {album.photos.map((photo, i) => <Photo key={i} photo={photo} index={i} />)}
    </div>
    <div className="folio-loose-clip" aria-hidden="true" />
  </div>;
}
export default function PrintEdition() {
  return <main className="folio-print">
    <PrintActions />
    <div className="folio-pages">
      <article className="folio-page folio-cover">
        <PageMark number={1} label="PRINT EDITION" />
        <div className="folio-cover-brand">SUN SHANE<span> / VOL. 01</span></div>
        <p className="folio-cover-kicker">HEMATOLOGY / CLINICAL LABORATORY</p>
        <h1 className="folio-cover-name"><span>NICOLE</span><span>SHANE</span><b>JUMAWID.</b></h1>
        <div className="folio-cover-portrait"><img src={portfolio.portrait} alt={portfolio.student} /></div>
        <div className="folio-cover-details"><strong>Completion<br />portfolio.</strong><span>Submitted to</span><b>{portfolio.submittedTo}</b></div>
        <div className="folio-cell folio-cell-one" aria-hidden="true" /><div className="folio-cell folio-cell-two" aria-hidden="true" />
        <PageFoot label="Personal academic folio" />
      </article>
      <article className="folio-page folio-index">
        <PageMark number={2} label="THE ARCHIVE" />
        <h2 className="folio-index-title"><span>THE</span><b>ARCHIVE.</b></h2>
        <p className="folio-intro">Five procedure files. One collection of laboratory photographs and reference views.</p>
        <div className="folio-index-list">
          {albums.map((album, i) => <div className="folio-index-row" key={album.name}>
            <span className="folio-index-num">{pad(i + 1)}</span>
            <div className="folio-index-image"><img src={album.src} alt="" /></div>
            <div className="folio-index-text"><h3>{album.name}</h3><p>{album.photos.length} views / {album.sourceCount} source {album.sourceCount === 1 ? "image" : "images"}</p></div>
            <span className="folio-index-page">{pad(i + 3)}</span>
          </div>)}
        </div>
        <PageFoot />
      </article>
      {albums.map((album, i) => <article className="folio-page folio-procedure" key={album.name}>
        <PageMark number={i + 3} label={`FILE ${pad(i + 1)}`} />
        <div className="folio-procedure-kicker"><span>CLINICAL LABORATORY / PROCEDURE FILE</span><b>{pad(i + 1)}</b></div>
        <h2 className={`folio-procedure-title${album.name.length > 10 ? " folio-procedure-long" : ""}`}>{album.name}</h2>
        <div className="folio-procedure-rule"><span>PHOTO DOCUMENTATION</span><span>{pad(album.photos.length)} VIEWS</span></div>
        <BookSpread album={album} index={i} />
        <div className="folio-reference"><div><span className="folio-reference-label">REFERENCE / {pad(i + 1)}</span><img src={album.src} alt={`${album.name} full reference photograph`} /></div><div className="folio-reference-note"><strong>In the archive.</strong><p>{album.sourceCount === 1 ? "The three cards show different views of one reference photograph, not three separate captures." : album.sourceCount < album.photos.length ? "Some of the displayed views share a source photograph." : "The cards show the individual photographs provided for this procedure."}</p></div></div>
        <PageFoot />
      </article>)}
      <article className="folio-page folio-end">
        <PageMark number={total} label="END OF FOLIO" />
        <div className="folio-end-title"><span>THAT'S</span><b>A WRAP.</b></div>
        <div className="folio-end-book" aria-hidden="true"><i /><span>SUN SHANE / VOL. 01</span><strong>HEMA<br />TOLOGY.</strong><small>COMPLETION PORTFOLIO</small><b>Folio.</b></div>
        <div className="folio-end-details"><strong>{portfolio.student}</strong><span>Hematology / Completion portfolio</span><span>Submitted to {portfolio.submittedTo}</span></div>
        <PageFoot label="End of photo documentation" />
      </article>
    </div>
  </main>;
}
