import { createInterface, type Interface } from "readline";
import { PokeAPI, ShallowLocations, Location, Pokemon } from "./pokeapi.js";


export type CLICommand = {
  name: string;
  description: string;
  callback: (state: State, ...args: string[]) => void;
};

export type State = {
  repl: Interface;
  commands: Record<string, CLICommand>;
  pokeapi: PokeAPI;
  nextLocationURL: string;
  prevLocationURL: string;
  pokedex: Record<string, Pokemon>;
};

export function commandExit(state: State): void {
    console.log("Closing the Pokedex... Goodbye!");
    state.repl.close();
    process.exit(0);
}

export function commandHelp(state: State): void {
    console.log("Welcome to the Pokedex!");
    console.log("Usage:\n");
    for (let commandName in state.commands) {
        let command = state.commands[commandName];
        console.log(`${command.name}: ${command.description}`);
    }
}

export async function commandMap(state: State): Promise<void> {
    const response: ShallowLocations = await state.pokeapi.fetchLocations(state.nextLocationURL);

    response.results.forEach((location) => {
        console.log(`${location.name}`);
    });
    state.nextLocationURL = response.next;
    state.prevLocationURL = response.previous;
}

export async function commandMapBack(state: State, ): Promise<void> {
    const response: ShallowLocations = await state.pokeapi.fetchLocations(state.prevLocationURL);

    response.results.forEach((location) => {
        console.log(`${location.name}`);
    });
    state.nextLocationURL = response.next;
    state.prevLocationURL = response.previous;
}

export async function commandExplore(state: State, ...args: string[]): Promise<void> {
    let locationName = args[0];
    if (!locationName) {
        console.log("Please provide a location name. Usage: explore <location_name>");
        return;
    }
    console.log(`Exploring ${locationName}...`);
    const response: Location | undefined = await state.pokeapi.fetchLocation(locationName);
    if (!response) {
        console.log(`Location "${locationName}" not found.`);
        return;
    }

    console.log("Found Pokemon:");
    for (let encounter of response.pokemon_encounters) {
        console.log(` - ${encounter.pokemon.name}`);
    }
}

export async function commandCatch(state: State, ...args: string[]): Promise<void> {
    const catchPower: number = 500;

    let pokemonName = args[0];
    if (!pokemonName) {
        console.log("Please provide a Pokemon name. Usage: catch <pokemon_name>");
        return;
    }
    console.log(`Throwing a Pokeball at ${pokemonName}...`);
    const response: Pokemon | undefined = await state.pokeapi.fetchPokemon(pokemonName);
    if (!response) {
        console.log(`Pokemon "${pokemonName}" not found.`);
        return;  
    }

    let catchChance = (catchPower - response.base_experience) / catchPower;
    let rng = Math.random();
    if (rng < catchChance) {
        console.log(`${pokemonName} was caught!`);
        state.pokedex[pokemonName] = response;
    } else {
        console.log(`${pokemonName} escaped!`);
    }
}

export function commandInspect(state: State, ...args: string[]): void {
    let pokemonName = args[0];
    if (!pokemonName) {
        console.log("Please provide a Pokemon name. Usage: inspect <pokemon_name>");
        return;
    }
    if (!(pokemonName in state.pokedex)) {
        console.log("you have not caught that pokemon");
        return;
    }

    let pokemon = state.pokedex[pokemonName];
    console.log(`Name: ${pokemon.name}`);
    console.log(`Height: ${pokemon.height}`);
    console.log(`Weight: ${pokemon.weight}`);
    console.log("Stats:");
    for (let stat of pokemon.stats) {
        console.log(`  -${stat.stat.name}: ${stat.base_stat}`);
    }
    console.log("Types:");
    for (let typeInfo of pokemon.types) {
        console.log(`  - ${typeInfo.type.name}`);
    }
}

export function commandPokedex(state: State):void {
    console.log("Your Pokedex:")
    if (Object.keys(state.pokedex).length === 0) {
        console.log(" - You have not caught any Pokemon yet.");
        return;
    }

    for (let pokemonName in state.pokedex) {
        console.log(` - ${pokemonName}`);
    }
}


export function getCommands(): Record<string, CLICommand> {
  return {
    help: {
        name: "help",
        description: "Displays a help message",
        callback: commandHelp,
    },
    exit: {
      name: "exit",
      description: "Exit the pokedex",
      callback: commandExit,
    },
    map: {
      name: "map",
      description: "Displays the names of 20 location areas in the Pokemon world. Each subsequent call displays the next 20 locations.",
      callback: commandMap,
    },
    mapb: {
      name: "mapb",
      description: "Displays the names of 20 location areas in the Pokemon world. Each subsequent call displays the previous 20 locations.",
      callback: commandMapBack,
    },
    explore: {
      name: "explore",
      description: "Explore a location area to see which Pokemon can be found there. Usage: explore <location_name>",
      callback: commandExplore,
    },
    catch: {
      name: "catch",
      description: "Attempt to catch a Pokemon by name. The Pokemon is added to your Pokedex when caught. Usage: catch <pokemon_name>",
      callback: commandCatch,
    },
    inspect: {
      name: "inspect",
      description: "Inspect a caught Pokemon to see its details. Usage: inspect <pokemon_name>",
      callback: commandInspect,
    },
    pokedex: {
      name: "pokedex",
      description: "List all caught Pokemon in your Pokedex.",
      callback: commandPokedex,
    },
    // can add more commands here
  };
}

export function initState(): State {
    const REPL = createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: "Pokedex > ",
    });
    const commands = getCommands();
    const pokeapi = new PokeAPI();
    return { repl: REPL, 
             commands: commands, 
             pokeapi: pokeapi, 
             nextLocationURL: PokeAPI.baseLocationURL, 
             prevLocationURL: PokeAPI.baseLocationURL,
             pokedex: {}
            };
}