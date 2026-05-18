// Dados usuário
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import FormContainer from '../components/ui/FormContainer';

function Perfil() {
  const [dados, setDados] = useState({ nome: '', cpf: '', telefone: '', sexo: '' });

  // BUSCA os dados assim que a página abre
  useEffect(() => {
    api.get("/usuario/me").then(res => setDados(res.data));
  }, []);

  const handleChange = (e) => setDados({ ...dados, [e.target.name]: e.target.value });

  // ENVIA os dados atualizados
  const salvar = async () => {
    try {
      await api.put("/usuario/me", dados);
      alert("Perfil atualizado!");
    } catch (err) {
      alert("Erro ao salvar.");
    }
  };

  return (
    <FormContainer title="Meu Perfil">
      <Input name="nome" value={dados.nome} onChange={handleChange} placeholder="Nome" />
      <Input name="cpf" value={dados.cpf || ''} onChange={handleChange} placeholder="CPF" />
      <Input name="telefone" value={dados.telefone || ''} onChange={handleChange} placeholder="Telefone" />
      <Input name="sexo" value={dados.sexo || ''} onChange={handleChange} placeholder="Sexo" />
      <Button onClick={salvar}>Salvar Alterações</Button>
    </FormContainer>
  );
}

export default Perfil;