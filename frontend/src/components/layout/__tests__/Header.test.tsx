import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Header from '../Header';

describe('Header Component', () => {
  it('should render the app title', () => {
    render(<Header />);
    
    expect(screen.getByText('Reunitus Command Center')).toBeInTheDocument();
  });

  it('should render notifications icon', () => {
    render(<Header />);
    
    const notificationButton = screen.getByLabelText('notifications');
    expect(notificationButton).toBeInTheDocument();
  });

  it('should render user avatar', () => {
    render(<Header />);
    
    const avatar = screen.getByText('U');
    expect(avatar).toBeInTheDocument();
  });

  it('should render the AppBar with correct attributes', () => {
    const { container } = render(<Header />);
    
    const appBar = container.querySelector('.MuiAppBar-root');
    expect(appBar).toBeInTheDocument();
  });
});

