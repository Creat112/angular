import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '@core/services/api/api.service';
import { Order } from '@core/models/api.models';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-orders.component.html',
  styleUrl: './admin-orders.component.css',
})
export class AdminOrdersComponent implements OnInit {
  orders: Order[] = [];
  loading = false;
  message = '';
  messageType: 'success' | 'error' | '' = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.api.getOrders().subscribe({
      next: (orders) => {
        this.orders = orders;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.flash('Failed to load orders', 'error');
      },
    });
  }

  updateStatus(order: Order, status: string): void {
    this.api.updateOrderStatus(order.id, status).subscribe({
      next: (res) => {
        if (res.status === 'success') {
          this.flash(`Order #${order.id} → ${status}`, 'success');
          this.load();
        } else {
          this.flash(res.message || 'Update failed', 'error');
        }
      },
      error: () => this.flash('Update failed', 'error'),
    });
  }

  deleteOrder(id: number): void {
    if (!confirm('Delete order?')) return;
    this.api.deleteOrder(id).subscribe({
      next: () => {
        this.flash('Order deleted', 'success');
        this.load();
      },
      error: () => this.flash('Delete failed', 'error'),
    });
  }

  flash(msg: string, type: 'success' | 'error'): void {
    this.message = msg;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
      this.messageType = '';
    }, 3000);
  }
}
