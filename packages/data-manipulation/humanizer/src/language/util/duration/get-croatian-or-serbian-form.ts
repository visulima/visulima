import getSlavicForm from "./get-slavic-form";

/**
 * CLDR plural category index for Croatian and Serbian (0 = other, 1 = one, 2 = few).
 * Integers follow the Slavic rule; a decimal count follows its fraction digits,
 * so 1.1 is "one", 1.2 "few" and 1.5 "other".
 */
const getCroatianOrSerbianForm = (counter: number): number => {
    if (Number.isInteger(counter)) {
        return getSlavicForm(counter);
    }

    const fraction = Number(String(counter).split(".")[1]);

    if (fraction % 10 === 1 && fraction % 100 !== 11) {
        return 1;
    }

    if (fraction % 10 >= 2 && fraction % 10 <= 4 && (fraction % 100 < 12 || fraction % 100 > 14)) {
        return 2;
    }

    return 0;
};

export default getCroatianOrSerbianForm;
