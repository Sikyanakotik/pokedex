import { Readline } from "node:readline/promises";
import { createInterface } from 'node:readline';
import { CLICommand, initState } from './state.js';


export function cleanInput(input: string): string[] {
    let splitString: string[] = input.split(/\s+/);
    let result: string[] = [];
    for (let word of splitString) {
        let trimmedWord = word.trim();
        if (trimmedWord === "") {
            continue;
        }
        result.push(trimmedWord.toLowerCase());
    }
    return result;
}  

export function startREPL(): void {
    let state = initState();
    let REPL = state.repl;

    REPL.prompt();        
    REPL.on("line", async (line: string) => {
        const cleanedInput = cleanInput(line);
        if ((cleanedInput.length > 0) && (cleanedInput[0] in state.commands)) {
            let command = cleanedInput[0];;
            let args = cleanedInput.slice(1);
            await state.commands[command].callback(state, ...args);
        }
        REPL.prompt();
    });
}    