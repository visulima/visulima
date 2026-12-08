const getCzechOrSlovakForm = (counter: number): number => {
    if (counter === 1) {
        return 0;
    }

    if (Math.floor(counter) !== counter) {
        return 1;
    }

    // CLDR's "few" category is exactly 2, 3 and 4; 102 takes the genitive plural
    if (counter >= 2 && counter <= 4) {
        return 2;
    }

    return 3;
};

export default getCzechOrSlovakForm;
