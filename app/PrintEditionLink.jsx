import { albums, portfolio } from "./portfolioData";

export default function PrintEditionLink() {
  return (
    <section className="print-edition" id="print-edition" aria-labelledby="print-edition-title">
      <div className="print-edition-inner">
        <div className="print-edition-top"><span>Sun Shane / Print edition</span><span>Vol. 01</span></div>
        <div className="print-edition-art" aria-hidden="true">
          <div className="print-edition-type"><span>TAKE IT</span><span>WITH YOU.</span></div>
          <div className="print-edition-book">
            <div className="print-edition-spine" />
            <i className="print-edition-paperclip" />
            <div className="print-edition-book-copy">
              <span>Sun Shane / Vol. 01</span>
              <strong>HEMA<br />TOLOGY.</strong>
              <small>Completion portfolio</small>
            </div>
            <i className="print-edition-binder" />
            <div className="print-edition-book-foot"><span>Print edition</span><b>Folio.</b></div>
          </div>
        </div>
        <div className="print-edition-bottom">
          <div>
            <h2 id="print-edition-title">Beyond the screen.</h2>
            <p>{albums.length} procedure files, collected in one printable folio.</p>
          </div>
          <div className="print-edition-actions">
            <a className="print-edition-download" href={portfolio.pdf} download="Nicole-Shane-Jumawid-Hematology-Folio.pdf">Download PDF <span aria-hidden="true">↓</span></a>
            <a className="print-edition-preview" href="/print">Preview print edition <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div className="print-edition-end">A4 / {String(albums.length + 3).padStart(2, "0")} pages / PDF</div>
      </div>
    </section>
  );
}
