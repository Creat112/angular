import { Component, OnInit } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '@core/services/auth/auth.service';
import { CartService } from '@core/services/cart/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit {
  cartCount = 0;
  isLoggedIn = false;
  isAdmin = false;
  userName = '';

  constructor(
    private auth: AuthService,
    private cart: CartService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.auth.user$.subscribe((user) => {
      this.isLoggedIn = !!user;
      this.isAdmin = user?.role === 'admin';
      this.userName = user?.name ?? '';
    });
    this.cart.cart$.subscribe(() => {
      this.cartCount = this.cart.getCartLength();
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/home']);
  }
}
