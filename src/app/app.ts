import { Component, OnInit } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { Navbar } from '@shared/navbar/navbar';
import { Footer } from '@shared/footer/footer';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '@core/services/auth/auth.service';
import { LoadingService } from '@core/loading/loading.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Navbar, Footer, CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  loading$;
  showStoreChrome = true;

  constructor(
    private loadingService: LoadingService,
    private authService: AuthService,
    private router: Router,
  ) {
    this.loading$ = this.loadingService.loading$;
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe((e) => {
        const url = (e as NavigationEnd).urlAfterRedirects;
        this.showStoreChrome = !url.startsWith('/admin');
      });
  }

  ngOnInit() {}
}
