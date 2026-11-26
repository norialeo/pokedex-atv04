package br.com.pokedex.api.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/** Documento da coleção "types" (tabela Types do Script_Pokedex.sql). */
@Document(collection = "types")
public class PokemonType {

    /** Nome do tipo dado aos Pokémon sem nenhum tipo (ex.: Mew no script). */
    public static final String TYPELESS = "Typeless";

    @Id
    private Integer id;
    private String name;

    public PokemonType() {
    }

    public PokemonType(Integer id, String name) {
        this.id = id;
        this.name = name;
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
}
