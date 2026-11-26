package br.com.pokedex.api.model;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * Documento da coleção "trainers".
 * Junta a tabela Trainers com Rel_Trainer_Pokemon: o time é a lista de IDs dos Pokémon,
 * na ordem do script e com repetições (o Koga tem três Venonat).
 */
@Document(collection = "trainers")
public class Trainer {

    @Id
    private Integer id;
    private String name;
    private int badges;
    private List<Integer> pokemonIds = new ArrayList<>();

    public Trainer() {
    }

    public Trainer(Integer id, String name, int badges, List<Integer> pokemonIds) {
        this.id = id;
        this.name = name;
        this.badges = badges;
        setPokemonIds(pokemonIds);
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getBadges() {
        return badges;
    }

    public void setBadges(int badges) {
        this.badges = badges;
    }

    public List<Integer> getPokemonIds() {
        return pokemonIds;
    }

    public void setPokemonIds(List<Integer> pokemonIds) {
        this.pokemonIds = pokemonIds == null ? new ArrayList<>() : new ArrayList<>(pokemonIds);
    }
}
