import { Cache } from "./pokecache.js";

export class PokeAPI {
  private static readonly baseURL = "https://pokeapi.co/api/v2";
  static baseLocationURL = PokeAPI.baseURL + "/location-area?limit=20&offset=0";
  static baseExploreURL = PokeAPI.baseURL + "/location-area/";
  static basePokemonURL = PokeAPI.baseURL + "/pokemon/";
  cache: Cache = new Cache(30 * 60 * 1000); // 30 minutes

  constructor() {}

  async fetchLocations(pageURL?: string): Promise<ShallowLocations> {
    if (!pageURL) {
      pageURL = PokeAPI.baseLocationURL;
    }

    let cachedResponse = this.cache.get<ShallowLocations>(pageURL);
    if (cachedResponse) {
      return cachedResponse;
    }

    const response = await fetch(pageURL ? pageURL : PokeAPI.baseLocationURL);
    let responseData = await response.json();
    this.cache.add<ShallowLocations>(pageURL, responseData);
    return responseData;
  }

  async fetchLocation(locationName: string): Promise<Location | undefined> {
    let locationURL = PokeAPI.baseExploreURL + locationName;

    let cachedResponse = this.cache.get<Location>(locationURL);
    if (cachedResponse) {
      return cachedResponse;
    }

    const response = await fetch(locationURL);
    if (!response.ok) {
        return undefined;
    }
    let responseData = await response.json();
    this.cache.add<Location>(locationURL, responseData);
    return responseData;
  }

  async fetchPokemon(pokemonName: string): Promise<Pokemon | undefined> {
    let pokemonURL = PokeAPI.basePokemonURL + pokemonName;

    let cachedResponse = this.cache.get<Pokemon>(pokemonURL);
    if (cachedResponse) {
      return cachedResponse;
    }

    const response = await fetch(pokemonURL);
    if (!response.ok) {
        return undefined;
    }
    let responseData = await response.json();
    this.cache.add<Pokemon>(pokemonURL, responseData);
    return responseData;
  }
};

export type ShallowLocations = {
  results: { name: string; url: string }[];
  next: string;
  previous: string;
};

export type Location = {
  name: string;
  pokemon_encounters: { pokemon: { name: string; url: string } }[];
};

export type Pokemon = {
    name: string;
    base_experience: number;
    height: number;
    weight: number;
    types: { type: { name: string; url: string } }[];
    stats: { base_stat: number; stat: { name: string; url: string } }[];
};