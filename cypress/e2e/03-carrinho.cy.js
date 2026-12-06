/// <reference types="cypress" />

describe('Funcionalidade: Carrinho de compras', () => {
  let products

  before(() => {
    cy.fixture('products').then((data) => { products = data })
  })

  beforeEach(() => {
    cy.loginAsStandardUser()
  })

  context('Na vitrine', () => {
    it('CT13 - deve adicionar um produto e atualizar o contador do carrinho', () => {
      cy.cartBadgeShouldBe(0)

      cy.addToCart(products.backpack.id)

      cy.cartBadgeShouldBe(1)
      cy.get(`[data-test="remove-${products.backpack.id}"]`).should('have.text', 'Remove')
    })

    it('CT14 - deve remover o produto pela vitrine e zerar o contador', () => {
      cy.addToCart(products.backpack.id)
      cy.cartBadgeShouldBe(1)

      cy.get(`[data-test="remove-${products.backpack.id}"]`).click()

      cy.cartBadgeShouldBe(0)
      cy.get(`[data-test="add-to-cart-${products.backpack.id}"]`).should('have.text', 'Add to cart')
    })
  })

  context('Na página do carrinho', () => {
    it('CT15 - deve listar os produtos adicionados com nome, quantidade e preço', () => {
      cy.addToCart(products.backpack.id)
      cy.addToCart(products.bikeLight.id)
      cy.cartBadgeShouldBe(2)

      cy.get('[data-test="shopping-cart-link"]').click()

      cy.location('pathname').should('eq', '/cart.html')
      cy.get('[data-test="inventory-item"]').should('have.length', 2)
      ;[products.backpack, products.bikeLight].forEach((product) => {
        cy.contains('[data-test="inventory-item"]', product.name).within(() => {
          cy.get('[data-test="item-quantity"]').should('have.text', '1')
          cy.get('[data-test="inventory-item-price"]').should('have.text', `$${product.price}`)
        })
      })
    })

    it('CT16 - deve remover um produto dentro do carrinho', () => {
      cy.addToCart(products.backpack.id)
      cy.addToCart(products.bikeLight.id)
      cy.get('[data-test="shopping-cart-link"]').click()

      cy.get(`[data-test="remove-${products.backpack.id}"]`).click()

      cy.get('[data-test="inventory-item"]').should('have.length', 1)
      cy.contains('[data-test="inventory-item"]', products.backpack.name).should('not.exist')
      cy.cartBadgeShouldBe(1)
    })

    it('CT17 - deve manter os itens do carrinho após recarregar a página', () => {
      cy.addToCart(products.boltTShirt.id)
      cy.get('[data-test="shopping-cart-link"]').click()

      cy.reload()

      cy.get('[data-test="inventory-item-name"]').should('have.text', products.boltTShirt.name)
      cy.cartBadgeShouldBe(1)
    })

    it('CT18 - deve voltar para a vitrine ao clicar em "Continue Shopping"', () => {
      cy.get('[data-test="shopping-cart-link"]').click()

      cy.get('[data-test="continue-shopping"]').click()

      cy.location('pathname').should('eq', '/inventory.html')
      cy.get('[data-test="title"]').should('have.text', 'Products')
    })
  })
})
