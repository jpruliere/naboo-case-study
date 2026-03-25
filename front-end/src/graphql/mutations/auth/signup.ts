import gql from "graphql-tag";

const Signup = gql`
  mutation Signup($signUpInput: SignUpInput!) {
    register(signUpInput: $signUpInput)
  }
`;

export default Signup;
