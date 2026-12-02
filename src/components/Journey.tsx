import { useI18n } from "../i18n";
import { extra, hasJourney } from "../data/extra";

export function Journey() {
  const { t, pick } = useI18n();
  if (!hasJourney) return null;
  const col = (title: string, list: typeof extra.education) =>
    list.length > 0 && (
      <div className="jr-col">
        <h3>{title}</h3>
        <ol>
          {list.map((e, i) => (
            <li key={i}>
              <span className="jr-period ltr">{pick(e.period)}</span>
              <b>{pick(e.title)}</b>
              <span>{pick(e.place)}</span>
              {e.note && <p>{pick(e.note)}</p>}
            </li>
          ))}
        </ol>
      </div>
    );
  return (
    <section className="journey" id="journey">
      <div className="wrap">
        <div className="kicker">
          {t("journey.kicker")}
        </div>
        <h2 className="h2">
          {t("journey.title")}
        </h2>
        <div className="jr-grid">
          {col(t("journey.edu"), extra.education)}
          {col(t("journey.exp"), extra.experience)}
        </div>
        {extra.testimonials.length > 0 && (
          <>
            <h3 className="jr-say">{t("journey.say")}</h3>
            <div className="jr-quotes">
              {extra.testimonials.map((q, i) => (
                <blockquote key={i}>
                  <p>{pick(q.text)}</p>
                  <footer>
                    <b>{pick(q.name)}</b>
                    {q.role && <span> · {pick(q.role)}</span>}
                  </footer>
                </blockquote>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
