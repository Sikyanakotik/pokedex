import { Cache } from "./pokecache.js";
export class PokeAPI {
    static baseURL = "https://pokeapi.co/api/v2";
    static baseLocationURL = PokeAPI.baseURL + "/location-area?limit=20&offset=0";
    static baseExploreURL = PokeAPI.baseURL + "/location-area/";
    static basePokemonURL = PokeAPI.baseURL + "/pokemon/";
    cache = new Cache(30 * 60 * 1000); // 30 minutes
    constructor() { }
    async fetchLocations(pageURL) {
        if (!pageURL) {
            pageURL = PokeAPI.baseLocationURL;
        }
        let cachedResponse = this.cache.get(pageURL);
        if (cachedResponse) {
            return cachedResponse;
        }
        const response = await fetch(pageURL ? pageURL : PokeAPI.baseLocationURL);
        let responseData = await response.json();
        this.cache.add(pageURL, responseData);
        return responseData;
    }
    async fetchLocation(locationName) {
        let locationURL = PokeAPI.baseExploreURL + locationName;
        let cachedResponse = this.cache.get(locationURL);
        if (cachedResponse) {
            return cachedResponse;
        }
        const response = await fetch(locationURL);
        if (!response.ok) {
            return undefined;
        }
        let responseData = await response.json();
        this.cache.add(locationURL, responseData);
        return responseData;
    }
    async fetchPokemon(pokemonName) {
        let pokemonURL = PokeAPI.basePokemonURL + pokemonName;
        let cachedResponse = this.cache.get(pokemonURL);
        if (cachedResponse) {
            return cachedResponse;
        }
        const response = await fetch(pokemonURL);
        if (!response.ok) {
            return undefined;
        }
        let responseData = await response.json();
        this.cache.add(pokemonURL, responseData);
        return responseData;
    }
}
;
