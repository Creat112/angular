import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '@core/services/api/api.service';
import { Coupon } from '@core/models/api.models';

@Component({
  selector: 'app-admin-coupons',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-coupons.component.html',
  styleUrl: './admin-coupons.component.css',
})
export class AdminCouponsComponent implements OnInit {
  coupons: Coupon[] = [];
  form = { code: '', type: 'percentage', value: 0 };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.getCouponsList().subscribe((c) => (this.coupons = c));
  }

  add(): void {
    this.api.addCoupon(this.form).subscribe(() => {
      this.form = { code: '', type: 'percentage', value: 0 };
      this.load();
    });
  }

  delete(id: number): void {
    this.api.deleteCoupon(id).subscribe(() => this.load());
  }
}
