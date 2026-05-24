import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '@core/services/api/api.service';
import { Adjustment } from '@core/models/api.models';

@Component({
  selector: 'app-admin-adjustments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-adjustments.component.html',
  styleUrl: './admin-adjustments.component.css',
})
export class AdminAdjustmentsComponent implements OnInit {
  adjustments: Adjustment[] = [];
  amount = 0;
  description = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.getAdjustments().subscribe((a) => (this.adjustments = a));
  }

  add(): void {
    this.api.addAdjustment(this.amount, this.description).subscribe(() => {
      this.amount = 0;
      this.description = '';
      this.load();
    });
  }
}
