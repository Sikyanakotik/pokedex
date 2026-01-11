import { initState } from './state.js';
export function cleanInput(input) {
    let splitString = input.split(/\s+/);
    let result = [];
    for (let word of splitString) {
        let trimmedWord = word.trim();
        if (trimmedWord === "") {
            continue;
        }
        result.push(trimmedWord.toLowerCase());
    }
    return result;
}
export function startREPL() {
    let state = initState();
    let REPL = state.repl;
    REPL.prompt();
    REPL.on("line", async (line) => {
        const cleanedInput = cleanInput(line);
        if ((cleanedInput.length > 0) && (cleanedInput[0] in state.commands)) {
            let command = cleanedInput[0];
            ;
            let args = cleanedInput.slice(1);
            await state.commands[command].callback(state, ...args);
        }
        REPL.prompt();
    });
}
