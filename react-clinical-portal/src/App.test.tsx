import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /Clinical Trial Portal/i })).toBeInTheDocument();
  });

  it('renders MUI button component', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: /MUI Button Component/i })).toBeInTheDocument();
  });
});
