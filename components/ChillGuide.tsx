import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { getChillContent, getChillTimes } from "@/lib/faq";
import { t, type Language } from "@/lib/i18n";

/** Chill-time table and common questions, rendered on the server as text. */
export function ChillGuide({ language }: { language: Language }) {
  const content = getChillContent(language);
  const minutes = t(language, "minutesShort");

  return (
    <>
      <Card>
        <CardHeader>
          <h2 className="text-xl leading-tight font-semibold">
            {content.tableTitle}
          </h2>
          <CardDescription>{content.tableIntro}</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-sm tabular-nums">
            <thead className="text-muted-foreground">
              <tr className="border-b">
                <th scope="col" className="py-2 pr-3 font-medium">
                  {content.containerHeader}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {content.freezerHeader}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {content.freezeAlertHeader}
                </th>
                <th scope="col" className="py-2 pl-3 font-medium">
                  {content.fridgeHeader}
                </th>
              </tr>
            </thead>
            <tbody>
              {getChillTimes().map((row) => (
                <tr key={row.id} className="border-b last:border-0">
                  <th scope="row" className="py-2 pr-3 font-medium">
                    {content.containers[row.id]}
                  </th>
                  <td className="px-3 py-2 font-semibold text-primary">
                    {row.freezer} {minutes}
                  </td>
                  <td className="px-3 py-2">
                    {row.freezeAlert} {minutes}
                  </td>
                  <td className="py-2 pl-3">
                    {row.fridge} {minutes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
        <CardFooter className="text-sm text-muted-foreground">
          {content.tableNote}
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-xl leading-tight font-semibold">
            {content.faqTitle}
          </h2>
        </CardHeader>
        <CardContent className="space-y-5">
          {content.faq.map(({ question, answer }) => (
            <section key={question} className="space-y-1">
              <h3 className="font-semibold">{question}</h3>
              <p className="text-sm text-muted-foreground">{answer}</p>
            </section>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
