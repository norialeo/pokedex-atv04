package br.com.pokedex.api.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.pokedex.api.model.Trainer;
import br.com.pokedex.api.service.TrainerService;

@RestController
@RequestMapping("/api/trainers")
public class TrainerController {

    private final TrainerService service;

    public TrainerController(TrainerService service) {
        this.service = service;
    }

    @GetMapping
    public List<Trainer> findAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public Trainer findById(@PathVariable Integer id) {
        return service.findById(id);
    }
}
