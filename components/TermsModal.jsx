import React from "react"

/**
 * TermsModalFinal component displays the terms and conditions for the Chrome extension "Strafanzeiger".
 * It includes sections on general terms, contract subject, user responsibilities, data protection,
 * liability, rights of the provider, and applicable law.
 */
const TermsModalFinal = ({ alreadyAccepted, onAccept }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-body">
          <h2>Nutzungsbedingungen für die Chrome-Extension "Strafanzeiger"</h2>
          <hr />

          {/* A. Allgemeine Nutzungsbedingungen */}
          <h3>A. Allgemeine Nutzungsbedingungen</h3>

          <h4>1. Geltungsbereich</h4>
          <p>
            1.1 Diese Nutzungsbedingungen regeln das Verhältnis zwischen dem
            Anbieter der Chrome-Extension <em>Strafanzeiger</em> und den Nutzern
            der Chrome-Extension (im Folgenden "Sie" oder "Nutzer"). Anbieter
            ist die natürliche oder juristische Person, die die ohne weitere
            Bearbeitung direkt im Browser ausführbare Programmversion der
            Chrome-Extension bereitstellt oder bereitgestellt hat (im Folgenden
            "wir" oder "uns"). Die Autoren des Quellcodes sind nicht automatisch
            Anbieter im rechtlichen Sinne. Diese Chrome-Extension wird im
            Folgenden auch als "Extension" bezeichnet.
          </p>
          <p>
            1.2 Die Nutzung der Extension ist ausschließlich volljährigen
            Privatpersonen gestattet. Eine gewerbliche Nutzung oder Nutzung
            durch Minderjährige ist nicht erlaubt.
          </p>
          <p>1.3 Die Extension wird kostenlos zur Verfügung gestellt.</p>
          <p>
            1.4 Durch die Nutzung der Extension erklären Sie sich mit diesen
            Nutzungsbedingungen einverstanden. Falls Sie nicht einverstanden
            sind, dürfen Sie die Extension nicht installieren oder verwenden.
          </p>

          <hr />

          <h4>2. Vertragsgegenstand</h4>
          <p>
            2.1 <em>Strafanzeiger</em> ist eine Open-Source-Chrome-Extension,
            die Nutzern als technisches Hilfsmittel dient, um öffentlich
            gepostete Inhalte auf X.com (ehemals Twitter) im Hinblick auf eine
            mögliche strafrechtliche Relevanz unverbindlich vorzuprüfen und
            Beweismaterial für eine etwaige Strafanzeige zu sichern.
          </p>
          <p>
            Die von der Extension bereitgestellten Bewertungen und
            Anzeigenentwürfe erfolgen automatisiert auf Grundlage von
            KI-Modellen und stellen weder eine verbindliche rechtliche
            Einschätzung noch eine abschließende Feststellung strafrechtlicher
            Relevanz dar. Die Extension ersetzt keine Rechtsberatung.
          </p>

          <p>2.2 Die Extension bietet die folgenden Funktionen:</p>
          <ul>
            <li>
              <strong>Automatische und manuelle Analyse von Tweets</strong>{" "}
              mittels KI-gestützter Bewertung (OpenAI API).
            </li>
            <li>
              <strong>Beweissicherung durch Screenshots</strong> und Extraktion
              relevanter Profildaten.
            </li>
            <li>
              <strong>
                Optionale Websuche nach weiteren öffentlich verfügbaren
                Informationen
              </strong>{" "}
              (Perplexity API).
            </li>
            <li>
              <strong>Automatisierte Erstellung eines Anzeigenentwurfs</strong>{" "}
              auf Basis der gesammelten Informationen.
            </li>
          </ul>
          <p>
            2.3 Die Extension selbst verarbeitet Daten nur lokal auf dem Gerät
            des Nutzers. Externe API-Dienste (OpenAI, Perplexity) werden nur auf
            ausdrückliche Veranlassung des Nutzers mit den erforderlichen Daten
            angesprochen.
          </p>
          <p>
            2.4 Die Installation und Nutzung erfolgt auf eigene Verantwortung
            des Nutzers. Wir haben keinen Einfluss darauf, wie und in welchem
            Umfang die Extension eingesetzt wird. Die Nutzung der durch die
            Extension erstellten Inhalte (z. B. Anzeigenentwürfe) liegt allein
            in der Verantwortung des Nutzers.
          </p>
          <p>
            2.5 Wir übernehmen keine Gewähr dafür, dass die Extension jederzeit
            fehlerfrei funktioniert, mit allen Geräten kompatibel ist oder
            dauerhaft zur Verfügung steht.
          </p>
          <p>
            2.6 Weder wir noch die Extension treffen rechtsverbindliche
            Entscheidungen darüber, ob ein bestimmter Inhalt strafbar ist oder
            ob eine Strafanzeige Erfolg haben wird. Die Extension unterstützt
            Sie ausschließlich bei der technischen Aufbereitung, Dokumentation
            und Vorstrukturierung von Informationen. Die Extension erbringt
            insbesondere keine Rechtsdienstleistungen im Sinne des
            Rechtsdienstleistungsgesetzes (RDG). Eine eigenständige rechtliche
            Prüfung durch Sie selbst und gegebenenfalls durch eine qualifizierte
            Rechtsanwältin oder einen qualifizierten Rechtsanwalt bleibt
            zwingend erforderlich.
          </p>

          <hr />

          <h4>3. Pflichten und Verantwortung der Nutzer</h4>
          <p>
            3.1 Sie verpflichten sich, die Extension nur im Einklang mit
            geltenden Gesetzen und diesen Nutzungsbedingungen zu verwenden.
            Insbesondere ist es nicht gestattet:
          </p>
          <ul>
            <li>
              die Extension zur Erfassung oder Speicherung personenbezogener
              Daten Dritter ohne eine entsprechende Rechtsgrundlage (z. B.
              berechtigtes Interesse) zu verwenden,
            </li>
            <li>Massenanalysen oder Data-Mining durchzuführen,</li>
            <li>
              die gewonnenen Daten für Zwecke zu verwenden, die nicht der
              Beweissicherung und rechtlichen Verfolgung dienen.
            </li>
          </ul>
          <p>
            3.2 Die durch die Extension erstellten Entwürfe sind lediglich
            Hilfsmittel. Sie sind selbst dafür verantwortlich, alle Inhalte zu
            überprüfen und deren rechtliche Zulässigkeit sicherzustellen, bevor
            Sie diese weiterverwenden. Die Extension ersetzt keine
            Rechtsberatung.
          </p>
          <p>
            3.3 Die Nutzung von API-Diensten (OpenAI, Perplexity) setzt voraus,
            dass der Nutzer eigenständig API-Schlüssel erwirbt und sich an die
            jeweiligen Nutzungsbedingungen der Drittanbieter hält. Wir sind
            nicht verantwortlich für deren Datenschutz- oder
            Nutzungsrichtlinien. Der Nutzer ist datenschutzrechtlich
            Verantwortlicher für jede Übermittlung seiner Inhalte an externe
            KI-Anbieter über eigene API-Schlüssel. Insbesondere verweisen wir
            darauf, dass für eine professionelle oder gewerbliche Nutzung
            zusätzliche rechtliche Anforderungen bestehen können (z. B.
            Abschluss eines Auftragsverarbeitungsvertrags), deren Einhaltung in
            Ihrer Verantwortung liegt.
          </p>
          <p>
            3.4 Sofern die Extension im Kontext von X.com eingesetzt wird,
            gelten zusätzlich die Nutzungsbedingungen und Richtlinien von X.com.
            Es obliegt Ihnen zu prüfen, ob die automatisierte Analyse von
            Inhalten durch die Extension mit den Vorgaben von X.com vereinbar
            ist.
          </p>

          <hr />

          {/* --- VEREINHEITLICHTES KAPITEL 4: Datenschutz & Datenverarbeitung --- */}
          <h4>4. Datenschutz &amp; Datenverarbeitung</h4>

          <p>
            <strong>4.1 Verantwortlicher</strong>
            <br />
            Sie sind für die Datenverarbeitung im Rahmen der Nutzung der
            Extension verantwortlich. Der Anbieter ist - vorbehaltlich einer
            ausdrücklich abweichenden schriftlichen Vereinbarung - weder
            Verantwortlicher noch Auftragsverarbeiter im Sinne der DSGVO, da die
            Verarbeitung grundsätzlich ausschließlich lokal auf Ihrem Endgerät
            erfolgt.
          </p>

          <p>
            <strong>4.2 Grundsatz</strong>
            <br />
            Die Extension speichert oder überträgt keine personenbezogenen Daten
            an den Anbieter oder Dritte, außer wenn dies durch den Nutzer selbst
            initiiert wird (z. B. API-Abfragen an OpenAI oder Perplexity).
          </p>
          <p>
            <strong>4.3 Datensicherheit und Sorgfaltspflicht</strong>
            <br />
            Der Nutzer ist selbst dafür verantwortlich, seine eigenen Daten zu
            sichern und sicherzustellen, dass keine unrechtmäßigen oder
            rechtswidrigen Datenverarbeitungen vorgenommen werden.
          </p>
          <p>
            <strong>4.4 Verarbeitung personenbezogener Daten</strong>
            <br />
            4.4.1 Die Extension verarbeitet keine personenbezogenen Daten der
            Nutzer auf einem eigenen Server. Alle Verarbeitungen finden lokal
            auf dem Rechner des Nutzers statt.
            <br />
            4.4.2 Personenbezogene Daten Dritter (z. B. Tweet-Inhalte und
            Profildaten) werden von der Extension nur zur Analyse und
            Beweissicherung verarbeitet. Diese Daten werden während der
            Verarbeitung temporär im Browser gehalten und nicht an den Anbieter
            der Extension übertragen.
            <br />
            4.4.3 Wenn der Nutzer OpenAI oder Perplexity zur Analyse nutzt,
            erfolgt die Datenübertragung an diese Anbieter direkt durch den
            Nutzer. Die Datenschutzrichtlinien der jeweiligen API-Anbieter sind
            zu beachten.
          </p>

          <p>
            <strong>4.5 Anonymisierung</strong>
            <br />
            Bei der automatisierten Analyse von Tweets Dritter werden
            Benutzername und URL des Tweets anonymisiert. Der Tweet-Text selbst
            bleibt unverändert. Bei der Nutzung der manuellen Analysefunktion
            muss der Nutzer personenbezogene Daten selbst ausreichend
            anonymisieren. In beiden Fällen obliegt die Verantwortung für die
            Einhaltung datenschutzrechtlicher Vorgaben dem Nutzer.
          </p>

          <p>
            <strong>4.6 Nutzung externer APIs</strong>
            <br />
            Die Nutzung der APIs von OpenAI und Perplexity erfordert eine
            eigenständige Registrierung bei diesen Diensten durch den Nutzer.
            Die Datenverarbeitung unterliegt den jeweiligen
            Datenschutzrichtlinien dieser Anbieter. Für die Datenverarbeitung,
            die bei diesen Drittanbietern stattfindet, sind wir weder
            Verantwortlicher noch Auftragsverarbeiter im Sinne der DSGVO. Durch
            Eingabe eines API-Keys eines Anbieters in die Extension erklärt der
            Nutzer, dass diese Dienste von der Extension genutzt werden sollen
            und übernimmt die Verantwortung für die aus der Nutzung
            resultierenden Datenverarbeitungen, rechtlichen Folgen und Kosten.
          </p>

          <p>
            <strong>4.7 Datenübermittlung in Drittländer</strong>
            <br />
            Wenn der Nutzer OpenAI oder Perplexity zur Analyse nutzt, können
            personenbezogene Daten in die USA oder andere Länder übertragen
            werden. Für diese Übermittlung gelten die Datenschutzvereinbarungen
            der jeweiligen API-Anbieter.
          </p>

          <p>
            <strong>4.8 Speicherung und Löschung</strong>
            <br />
            Die Extension arbeitet lokal und speichert keine personenbezogenen
            Daten auf einem Server. Alle Daten bleiben lokal auf dem Gerät des
            Nutzers, bis dieser sie löscht; im Speicher des Browsers abgelegte
            Inhalte werden vor dem Speichern zusätzlich verschlüsselt. Bei der
            Nutzung der externen APIs (von OpenAI oder Perplexity) kann es gemäß
            den Richtlinien der jeweiligen Anbieter zu einer Speicherung der
            übermittelten und generierten Daten auf deren Servern kommen. Der
            Nutzer ist selbst dafür verantwortlich, die jeweiligen
            Speicherfristen und Löschmechanismen der Drittanbieter zu prüfen und
            gegebenenfalls Maßnahmen zur Löschung der Daten zu ergreifen.
          </p>
          <p>
            <strong>4.9 Betroffenenrechte</strong>
            <br />
            Sie haben das Recht auf Auskunft, Berichtigung und Löschung Ihrer
            eigenen Daten, soweit diese durch die Extension verarbeitet werden.
            Da die Extension keine zentralisierte Speicherung durchführt, liegt
            die Verantwortung für die Verwaltung und Löschung der lokal im
            Browser oder auf Ihrem Gerät gespeicherten Daten ausschließlich bei
            Ihnen als Nutzer.
          </p>
          <p>
            Wenn Sie im Rahmen der Nutzung der Extension Daten an Drittanbieter
            wie OpenAI oder Perplexity übermitteln, erfolgt dies in eigener
            Verantwortung und auf Grundlage der von Ihnen mit diesen Anbietern
            geschlossenen Verträge und Nutzungsbedingungen. Etwaige
            Betroffenenrechte (z. B. Auskunft, Löschung oder Einschränkung der
            Verarbeitung) hinsichtlich dort gespeicherter Daten müssen Sie
            direkt gegenüber diesen Drittanbietern geltend machen. Wir erhalten
            keinen Zugriff auf diese Daten und können deren Verarbeitung nicht
            beeinflussen.
          </p>

          <p>
            <strong>4.10 Browser-Console-Logs</strong>
            <br />
            Die Extension schreibt zu Zwecken der Fehlersuche und Transparenz
            Protokolleinträge (Logs) in die Browser-Konsole. Diese Logs können
            ausgetauschte Inhalte mit API-Providern sowie andere verarbeitete
            Daten enthalten, darunter auch personenbezogene Daten. Die Logs sind
            temporär nur lokal im Browser zugänglich und werden spätestens beim
            Schließen des Browsers automatisch gelöscht. Die Logs selbst werden
            nicht an uns oder Dritte übertragen oder serverseitig gespeichert.
          </p>

          <hr />

          <h4>5. Haftungsausschluss</h4>
          <p>
            5.1 Die Nutzung der Extension erfolgt auf eigene Gefahr. Wir
            übernehmen insbesondere keine Haftung für:
          </p>
          <ul>
            <li>
              fehlerhafte, unvollständige oder missverständliche KI-Analysen,
            </li>
            <li>
              die unzutreffende oder irreführende Einstufung von Inhalten als
              (nicht) strafrechtlich relevant,
            </li>
            <li>
              rechtliche, tatsächliche oder sonstige Folgen, die sich aus der
              Verwendung der Extension, der Auswertung der Analyseergebnisse
              oder der Nutzung der erstellten Anzeigenentwürfe ergeben.
            </li>
          </ul>

          <p>
            5.2 Wir garantieren nicht, dass durch die Extension erkannte oder
            gekennzeichnete Inhalte tatsächlich strafrechtlich relevant sind
            oder dass mit einer auf Basis der Extension erstellten Anzeige eine
            behördliche Verfolgung eingeleitet wird. Die von der Extension
            ausgegebenen Bewertungen und Entwürfe sind ausschließlich als
            unverbindliche technische Unterstützung zu verstehen und können
            fehlerhaft, unvollständig oder sachlich unzutreffend sein. Sie
            ersetzen keine rechtliche Prüfung und sind nicht als Rechtsberatung
            zu verstehen.
          </p>

          <p>
            5.3 <strong>Rechtliche Hinweise</strong>: Soweit wir in dieser
            Extension, in der zugehörigen Dokumentation oder in automatisch
            generierten Texten (insbesondere Anzeigenentwürfen oder
            Einschätzungen zur strafrechtlichen Relevanz) Informationen zu
            möglichen rechtlichen oder datenschutzrechtlichen Anforderungen
            geben (z. B. Hinweise zu DSGVO, EU AI Act,
            Auftragsverarbeitungsverträgen oder anderen Compliance-Vorgaben),
            stellen diese Hinweise unverbindliche Informationen und keine
            Rechtsberatung dar. Wir übernehmen keine Gewähr für Aktualität,
            Richtigkeit oder Vollständigkeit solcher Informationen. Die
            Extension erbringt keine Rechtsdienstleistungen im Sinne des
            Rechtsdienstleistungsgesetzes (RDG). Es liegt in Ihrer
            Verantwortung, sich eigenständig über die geltenden
            Rechtsvorschriften und Anforderungen zu informieren, gegebenenfalls
            rechtlichen Rat einzuholen und für die Einhaltung aller gesetzlichen
            Vorgaben zu sorgen.
          </p>
          <p>5.4 Zwingende gesetzliche Haftungsregelungen bleiben unberührt.</p>

          <hr />

          <h4>6. Rechte des Anbieters</h4>
          <p>
            6.1 Wir behalten uns vor, die Extension weiterzuentwickeln, zu
            ändern oder einzustellen.
          </p>
          <p>
            6.2 Da die Extension lokal auf dem Gerät des Nutzers ausgeführt wird
            und wir keine Kontrolle über deren Nutzung haben, können wir nach
            dem technischen Stand zur erstmaligen Veröffentlichung der Software
            keine technischen Maßnahmen ergreifen, um einzelne Nutzer von der
            Nutzung auszuschließen. Sollte ein Nutzer gegen diese
            Nutzungsbedingungen oder geltendes Recht verstoßen, behalten wir uns
            vor, rechtliche Schritte einzuleiten oder technische Maßnahmen
            anzuwenden, wenn diese verfügbar werden.
          </p>

          <hr />

          <h4>7. Open-Source-Software und Third-Party Lizenzen</h4>
          <p>
            7.1 Diese Extension verwendet Open-Source-Software von
            Drittanbietern. Die vollständige Liste aller verwendeten
            Bibliotheken und deren Lizenzen finden Sie{" "}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault()
                chrome.tabs.create({
                  url: chrome.runtime.getURL("tabs/ThirdPartyLicenses.html")
                })
              }}
              style={{
                color: "#0056b3",
                textDecoration: "underline",
                cursor: "pointer"
              }}>
              hier
            </a>
            .
          </p>
          <p>
            7.2 Die Nutzung dieser Komponenten Dritter unterliegt den jeweiligen
            Lizenzbedingungen der Urheber.
          </p>

          <hr />

          <h4>8. Anwendbares Recht, Schlussbestimmungen</h4>
          <p>8.1 Es gilt das Recht der Bundesrepublik Deutschland.</p>
          <p>
            8.2 Sollte eine Bestimmung dieser Nutzungsbedingungen unwirksam sein
            oder werden, bleibt die Wirksamkeit der übrigen Bestimmungen
            unberührt.
          </p>

          <hr />
          <p>
            Diese Nutzungsbedingungen und Datenschutzhinweise können von Zeit zu
            Zeit aktualisiert werden. Die jeweils gültige Fassung wird in der
            Extension oder auf der offiziellen Webseite des Projekts zur
            Verfügung gestellt.
          </p>

          <button onClick={onAccept}>
            {alreadyAccepted ? "✅ Bereits akzeptiert" : "Akzeptieren"}
          </button>
        </div>
      </div>
    </div>
  )
}

export default TermsModalFinal
