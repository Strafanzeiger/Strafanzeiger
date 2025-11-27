import React from "react"

const EvaluateWarningModal = ({ onConfirm, onCancel }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-body">
          <h2>Hinweis zur automatischen Datenverarbeitung</h2>
          <hr />
          <p>
            Du startest jetzt die automatische KI-gestützte Auswertung aller
            verfügbaren Inhalte dieser Seite.
          </p>
          <p>
            Dabei werden u.a. personenbezogene Daten (z. B. Kommentare,
            Nutzernamen) automatisch verarbeitet und zur Analyse an externe
            Dienste (OpenAI, ggf. Perplexity) gesendet.
          </p>
          <p>
            Du bist verantwortlich dafür, dass die Verarbeitung dieser Daten im
            Einklang mit geltendem Datenschutzrecht (insbesondere DSGVO)
            erfolgt. Nutze diese Funktion insbesondere nur, wenn bereits ein
            begründeter Anfangsverdacht besteht (z. B. durch erste sichtbare
            Kommentare).
          </p>
          <p>
            Du bist auch dafür verantwortlich, wenn du durch die Auswertung
            andere Rechte verletzen solltest, z. B. wenn du damit gegen die für
            Dich geltenden Nutzungsbedingungen der Webseite verstößt.
          </p>
          <hr />
          <div className="modal-actions">
            <button onClick={onConfirm}>
              Ich bestätige und möchte fortfahren
            </button>
            <button onClick={onCancel} className="cancel-button">
              Auswertung nicht durchführen
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EvaluateWarningModal
