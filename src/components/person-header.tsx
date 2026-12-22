import { Fill } from "./fill";
import { fullName, person } from "../content/site";
import { photo } from "../content/photo";

/** The faculty's and the department's own sites: the portal asks for both as links. */
const facultyUrl = "https://fist.iknt.donntu.ru/";
const departmentUrl = "https://kek.fist.donntu.ru/";

/**
 * Who this site belongs to, repeated at the top of every page as the masters portal asks:
 * photo, full name, faculty and department (links to their sites), specialty, the thesis
 * topic and the supervisor. The video stays on the home page only.
 */
export function PersonHeader() {
  return (
    <div className="mx-auto flex max-w-6xl gap-5 border-b border-rule px-5 pt-2 pb-6 text-sm sm:gap-6">
      {photo ? (
        // alt="": the name right next to it already says who this is
        <img
          src={photo}
          alt=""
          width={480}
          height={480}
          className="size-20 shrink-0 rounded-lg object-cover ring-1 ring-rule sm:size-28"
        />
      ) : (
        <div className="grid size-20 shrink-0 place-items-center rounded-lg text-xs ring-1 ring-rule sm:size-28">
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
          Специальность: «<Fill>{person.specialty}</Fill>»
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
