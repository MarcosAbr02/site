// Dados do cardápio (edite aqui).
// Cada produto tem 1 ou mais "opcoes" (tamanho/sabor). Com mais de uma, o card mostra seletor.
// "promo" (opcional) aplica o preço a cada grupo, somando qualquer sabor do produto.
const CATEGORIAS = [
  { id: "taca", nome: "Taças e Travessas" },
  { id: "tortas", nome: "Tortas" },
  { id: "bombons", nome: "Bombons" },
];

const PRODUTOS = [
  { id: "banoffe", cat: "taca", nome: "Banoffe", opcoes: [
    { rotulo: "Taça 1,25 L", preco: 110, img: "BANOFFE NA TAÇA 1.25 L.jpeg" },
    { rotulo: "Travessa 2 L", preco: 170, img: "BANOFFE NA TRAVESSA 2L.jpeg" },
  ] },
  { id: "surpresa-uva", cat: "taca", nome: "Surpresa de Uva", opcoes: [
    { rotulo: "Taça 1,25 L", preco: 130, img: "SURPRESA DE UVA NA TAÇA.jpeg" },
    { rotulo: "Travessa 2 L", preco: 180, img: "SURPRESA DE UVA NA TRAVESSA 2L.jpeg" },
  ] },
  { id: "surpresa-morango", cat: "taca", nome: "Surpresa de Morango", opcoes: [
    { rotulo: "Taça 1,25 L", preco: 200, img: "SURPRESA DE MORANGO NA TAÇA.jpeg" },
  ] },
  { id: "mousse-maracuja", cat: "taca", nome: "Mousse de Maracujá", opcoes: [
    { rotulo: "Travessa 2 L", preco: 150, img: "MOUSSE DE MARACUJÁ TRAVESSA 2L.jpeg" },
  ] },

  { id: "torta-limao", cat: "tortas", nome: "Torta de Limão", opcoes: [
    { rotulo: "2 L", preco: 150, img: "TORTA DE LIMÃO 2L.jpeg" },
    { rotulo: "Massa amanteigada", preco: 170, img: "TORTA DE LIMÃO MASSA AMANTEIGADA.jpeg" },
  ] },

  { id: "bombom-unidade", cat: "bombons", nome: "Bombom (unidade)", promo: { quantidade: 3, preco: 45 }, opcoes: [
    { rotulo: "Morango c/ chocolate", preco: 17, img: "BOMBOM DE MORANGO C CHOCOLATE UN.jpeg" },
    { rotulo: "Morango cravejado", preco: 17, img: "BOMBOM MORANGO CRAVEJADO UN.jpeg" },
    { rotulo: "Coxinha de brigadeiro c/ morango", preco: 17, img: "COXINHA BRIGADEIRO C MORANGO UN.jpeg" },
  ] },
  { id: "bombom-travessa", cat: "bombons", nome: "Bombom de Travessa 2 L", opcoes: [
    { rotulo: "Morango", preco: 250, img: "BOMBOM DE TRAVESSA MORANGO 2L.jpeg" },
    { rotulo: "Morango c/ chocolate", preco: 250, img: "BOM BOM DE TRAVESSA MORANGO C CHOCOLATE 2L.jpeg" },
    { rotulo: "Morango cravejado", preco: 250, img: "BOMBOM DE TRAVESSA MORANGO CRAVEJADO 2L.jpeg" },
  ] },
];

const brl =(n) => (n == null ? "Consulte" : "R$ " + n.toFixed(2).replace(".", ","));
