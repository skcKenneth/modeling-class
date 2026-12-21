theorem twoRunRates {R : Type} [Add R]
    (assoc : ∀ x y z : R, (x + y) + z = x + (y + z))
    (left : ∀ x y z : R, x + y = x + z → y = z)
    (right : ∀ x y z : R, y + x = z + x → y = z)
    (q f r g : R)
    (h₁ : q + f = r + g) (h₂ : (q + q) + f = (r + r) + g) :
    q = r ∧ f = g := by
  rw [assoc, assoc r, h₁] at h₂
  have h := right (r + g) q r h₂
  rw [h] at h₁
  exact ⟨h, left r f g h₁⟩
#check twoRunRates
#print axioms twoRunRates
