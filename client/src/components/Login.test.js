import { render,screen } from "@testing-library/react";
import Login from "./Login";
describe('test Login component', () => {
    it('test text Login',()=>{
        render(<Login />);
        const element=screen.getByText('Login');
        expect(element).toBeInTheDocument();
    })
    it('test email input box',()=>{
        render(<Login />);
        const element=screen.getByTestId('e1');
        expect(element).toBeInTheDocument();
    })
    it('test submit button',()=>{
        render(<Login />);
        const element=screen.getByTestId('e3');
        expect(element).toBeInTheDocument();
    });
})