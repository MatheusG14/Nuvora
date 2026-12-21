import { Link } from 'react-router-dom';

function InfoLayout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main id="main-content" className="info-page">
      <h1>{title}</h1>
      <div className="info-content">{children}</div>
      <div className="form-actions info-actions">
        <Link to="/" className="btn-secondary">Voltar ao início</Link>
        <Link to="/ajuda" className="btn-link">Central de ajuda</Link>
      </div>
    </main>
  );
}

export function HelpPage() {
  return (
    <InfoLayout title="Central de ajuda">
      <section>
        <h2>Pedidos</h2>
        <ul>
          <li>Onde acompanho meu pedido? Em <Link to="/minha-conta/pedidos">Minha conta → Pedidos</Link> ou pelo link de confirmação enviado após a compra.</li>
          <li>Como cancelo um pedido? Pedidos ainda não enviados podem ser cancelados em até 2 horas pelo e-mail de confirmação (simulado nesta versão).</li>
        </ul>
      </section>
      <section>
        <h2>Pagamentos</h2>
        <ul>
          <li>Aceitamos Pix, cartão de crédito e boleto. Pagamentos são processados em ambiente de testes (sandbox).</li>
          <li>Boleto compensado em até 2 dias úteis (simulado).</li>
        </ul>
      </section>
      <section>
        <h2>Frete</h2>
        <ul>
          <li>Frete padrão grátis em compras acima de R$ 299; caso contrário, R$ 29,90.</li>
          <li>Frete expresso por R$ 39,90, entrega em 1 a 3 dias úteis.</li>
        </ul>
      </section>
      <section>
        <h2>Contato</h2>
        <p>
          Fale conosco pelo e-mail <strong>ajuda@nuvora.com.br</strong> ou acesse a{' '}
          <Link to="/contato">página de contato</Link>.
        </p>
      </section>
    </InfoLayout>
  );
}

export function ContactPage() {
  return (
    <InfoLayout title="Contato">
      <p>
        Nossa equipe responde de segunda a sexta, das 9h às 18h (horário de Brasília).
      </p>
      <section>
        <h2>Canal de atendimento</h2>
        <ul>
          <li><strong>E-mail:</strong> contato@nuvora.com.br</li>
          <li><strong>Prazo de resposta:</strong> até 1 dia útil (simulado)</li>
        </ul>
      </section>
      <section>
        <h2>Trocas e devoluções</h2>
        <p>
          Você tem 7 dias após o recebimento para desistir da compra, conforme o{' '}
          <Link to="/trocas">Código de Defesa do Consumidor</Link>.
        </p>
      </section>
    </InfoLayout>
  );
}

export function ReturnsPage() {
  return (
    <InfoLayout title="Trocas e devoluções">
      <section>
        <h2>Direito de arrependimento</h2>
        <p>
          De acordo com o art. 49 do CDC, você pode desistir da compra em até 7 dias
          corridos após o recebimento do produto, com reembolso integral.
        </p>
      </section>
      <section>
        <h2>Como solicitar</h2>
        <ol>
          <li>Acesse <Link to="/contato">Contato</Link> e informe o número do pedido.</li>
          <li>Enviaremos as instruções de postagem (simulado).</li>
          <li>Após o recebimento e avaliação do produto, o estorno é processado em até 5 dias úteis.</li>
        </ol>
      </section>
      <section>
        <h2>Condições</h2>
        <ul>
          <li>Produto deve estar sem uso, com acessórios e embalagem originais.</li>
          <li>Produtos personalizados ou selados não podem ser devolvidos.</li>
        </ul>
      </section>
    </InfoLayout>
  );
}

export function TermsPage() {
  return (
    <InfoLayout title="Termos de Uso">
      <p className="muted">Última atualização: versão de demonstração.</p>
      <section>
        <h2>1. Aceitação</h2>
        <p>
          Ao usar a Nuvora, você concorda com estes termos. Se não concordar,
          não utilize a loja.
        </p>
      </section>
      <section>
        <h2>2. Conta</h2>
        <p>
          Você é responsável por manter a confidencialidade da sua senha e por
          todas as atividades na sua conta.
        </p>
      </section>
      <section>
        <h2>3. Produtos e preços</h2>
        <p>
          Trabalhamos para exibir informações precisas, mas erros podem ocorrer.
          Em caso de divergência de preço, o valor correto será confirmado antes
          da cobrança.
        </p>
      </section>
      <section>
        <h2>4. Pagamentos</h2>
        <p>
          Aceitamos Pix, cartão de crédito e boleto, processados em ambiente de
          testes (sandbox) nesta versão.
        </p>
      </section>
      <section>
        <h2>5. Limitação de responsabilidade</h2>
        <p>
          A Nuvora não se responsabiliza por indisponibilidades causadas por
          fatores fora de seu controle.
        </p>
      </section>
    </InfoLayout>
  );
}

export function PrivacyPage() {
  return (
    <InfoLayout title="Política de Privacidade">
      <p className="muted">Última atualização: versão de demonstração.</p>
      <section>
        <h2>1. Dados coletados</h2>
        <p>
          Coletamos dados de cadastro (nome, e-mail, telefone), endereço de
          entrega e histórico de pedidos, necessários para processar suas compras.
        </p>
      </section>
      <section>
        <h2>2. Uso dos dados</h2>
        <ul>
          <li>Processar e entregar pedidos</li>
          <li>Enviar comunicações sobre seus pedidos</li>
          <li>Melhorar a experiência na loja</li>
        </ul>
      </section>
      <section>
        <h2>3. Pagamentos</h2>
        <p>
          Dados de cartão nunca são armazenados por esta loja — o processamento
          é feito por operadora parceira em ambiente seguro.
        </p>
      </section>
      <section>
        <h2>4. Armazenamento</h2>
        <p>
          Nesta versão de demonstração, os dados ficam armazenados localmente no
          seu navegador. Em produção, serão armazenados de forma segura em
          infraestrutura em nuvem.
        </p>
      </section>
      <section>
        <h2>5. Seus direitos</h2>
        <p>
          Você pode solicitar acesso, correção ou exclusão dos seus dados pelo
          e-mail contato@nuvora.com.br.
        </p>
      </section>
    </InfoLayout>
  );
}
