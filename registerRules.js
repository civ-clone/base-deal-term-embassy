"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const criteria_1 = require("@civ-clone/core-deal/criteria");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Embassy_1 = require("@civ-clone/base-unit-action-establish-embassy/Embassy");
const EmbassyTerm_1 = require("./EmbassyTerm");
const TermCarriedOut_1 = require("@civ-clone/core-deal/Rules/TermCarriedOut");
const TermChoices_1 = require("@civ-clone/core-deal/Rules/TermChoices");
const TermValid_1 = require("@civ-clone/core-deal/Rules/TermValid");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const embassy_1 = require("@civ-clone/base-diplomacy/lib/embassy");
/** Embassies as a term in `game`: letting another player have one. */
const register = (game) => {
    // An embassy may be saved in a game where no unit establishes them.
    game.classes.register(Embassy_1.default, EmbassyTerm_1.default);
    // One a wonder gives doesn't count: it can be lost.
    const canGive = (from, to) => from !== to &&
        !(0, embassy_1.hasOwnEmbassy)({ interactionRegistry: game.interactions }, to, from);
    game.rules.register(new TermChoices_1.default('base-deal-term-embassy:choices', (0, criteria_1.choosing)(EmbassyTerm_1.default), new Effect_1.default((from, to) => canGive(from, to) ? [new EmbassyTerm_1.default(from, to)] : [])), new TermValid_1.default('base-deal-term-embassy:valid', (0, criteria_1.termIs)(EmbassyTerm_1.default), new Effect_1.default((term) => canGive(term.from(), term.to()))), new TermCarriedOut_1.default('base-deal-term-embassy:carried-out', (0, criteria_1.termIs)(EmbassyTerm_1.default), new Effect_1.default((term) => {
        game.interactions.register(new Embassy_1.default(term.to(), term.from(), game.rules, game.turn));
    })));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map