import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-thankyou',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './thankyou.html',
  styleUrl: './thankyou.css',
})
export class Thankyou implements OnInit {
  orderId = '';

  constructor(@Inject(PLATFORM_ID) private platformId: object) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.orderId = sessionStorage.getItem('lastOrderId') ?? '';
    }
  }
}
