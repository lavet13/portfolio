import { Fill } from "./fill";
import { fullName, person } from "../content/site";

/** The faculty's and the department's own sites: the portal asks for both as links. */
const facultyUrl = "https://fist.iknt.donntu.ru/";
const departmentUrl = "https://kek.fist.donntu.ru/";

/**
 * Who this site belongs to, repeated at the top of every page as the masters portal asks:
 * photo, full name, faculty and department (links to their sites), направление (code and
 * name), профиль, the thesis topic and the supervisor. The video stays on the home page only.
 */
export function PersonHeader() {
  return (
    <div className="mx-auto flex flex-col min-[25rem]:flex-row max-w-6xl gap-5 border-b border-rule px-5 pt-2 pb-6 text-sm sm:gap-6">
      {__HAS_PHOTO__ ? (
        // shown at 96×128 on phones, 120×160 from sm, 150×200 from lg; the three files from
        // scripts/photo.ts let the browser pick the smallest one that is still sharp there
        // (180×240 on an ordinary desktop screen, 360×480 on 2x and 3x screens)
        // alt="": the name right next to it already says who this is
        <img
          src="./photo_180x240.jpg"
          srcSet="./photo_90x120.jpg 90w, ./photo_180x240.jpg 180w, ./photo_360x480.jpg 360w"
          sizes="(min-width: 1024px) 150px, (min-width: 640px) 120px, 96px"
          alt=""
          width={150}
          height={200}
          className="h-32 w-24 shrink-0 rounded-lg object-cover ring-1 ring-rule sm:h-40 sm:w-30 lg:h-50 lg:w-[150px]"
        />
      ) : (
        <div className="grid h-32 w-24 shrink-0 place-items-center rounded-lg text-xs ring-1 ring-rule sm:h-40 sm:w-30 lg:h-50 lg:w-[150px]">
          <Fill>[[Фото]]</Fill>
        </div>
      )}
      <div className="min-w-0 space-y-1">
        <p className="text-lg leading-tight font-semibold">
          <Fill>{fullName}</Fill>
        </p>
        <p>
          <a href={facultyUrl} className="text-stamp hover:underline">
            <Fill>{person.faculty}</Fill>
          </a>
        </p>
        <p>
          <a href={departmentUrl} className="text-stamp hover:underline">
            <Fill>{person.department}</Fill>
          </a>
        </p>
        <p className="text-muted">
          Направление: <Fill>{person.specialtyCode}</Fill> «
          <Fill>{person.specialty}</Fill>»
        </p>
        <p className="text-muted">
          Профиль: «<Fill>{person.profile}</Fill>»
        </p>
        <p className="text-muted">
          Тема выпускной квалификационной работы магистра: «
          <Fill>{person.thesis}</Fill>»
        </p>
        <p className="text-muted">
          Руководитель ВКР: <Fill>{person.supervisor}</Fill>
        </p>
      </div>
    </div>
  );
}
