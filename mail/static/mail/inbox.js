document.addEventListener('DOMContentLoaded', function() {

  // Use buttons to toggle between views
  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', compose_email);
  document.querySelector('#compose-form').addEventListener('submit', send_email);

  // By default, load the inbox
  load_mailbox('inbox');
});

function compose_email() {

  // Show compose view and hide other views
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';

  // Clear out composition fields
  document.querySelector('#compose-recipients').value = '';
  document.querySelector('#compose-subject').value = '';
  document.querySelector('#compose-body').value = '';
}

function load_mailbox(mailbox) {
  
  // Show the mailbox and hide other views
  document.querySelector('#emails-view').style.display = 'block';
  document.querySelector('#compose-view').style.display = 'none';
  const emailsView = document.querySelector('#emails-view');

  // Show the mailbox name
  emailsView.innerHTML = `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;
  fetch(`/emails/${mailbox}`)
    .then(response => response.json())
    .then(data => {
      if (data.error) {
        alert(data.error);
      } else {
        data.forEach(email => {
          const div = document.createElement('div');
          div.style.border = '1px solid #ccc';
          div.style.padding = '10px';
          div.style.marginBottom = '5px';
          div.style.cursor = 'pointer';
          div.innerHTML = `${email.sender} - ${email.subject} - ${email.timestamp}`;
          if (email.read) {
            div.style.backgroundColor = '#f0f0f0';
          } else {
            div.style.backgroundColor = 'white';
          }
          div.addEventListener('click', () => {
            view_email(email.id, mailbox);
          });
          emailsView.append(div);
        });
      }
    });
}

function send_email(event) {
    event.preventDefault();
    const body=document.querySelector('#compose-body').value;
    const subject=document.querySelector('#compose-subject').value;
    const recipients= document.querySelector('#compose-recipients').value;
    fetch('/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'    },
      body: JSON.stringify({
        recipients: recipients,
        subject: subject,
        body: body
      })
    })
    .then(response => response.json())
    .then(data => {
      if (data.error) {
        alert(data.error);
      } else {
        alert(data.message);
        load_mailbox('sent');
      }
    });
}

function view_email(id, mailbox) {
  fetch(`/emails/${id}`)
  .then(response => response.json())
  .then(data => {
    if (data.error) {
      alert(data.error);
      return;}
      const emailsView = document.querySelector('#emails-view');
      emailsView.innerHTML = '';
      emailsView.innerHTML = `
        <p><strong>From:</strong> ${data.sender}</p>
        <p><strong>To:</strong> ${data.recipients}</p>
        <p><strong>Subject:</strong> ${data.subject}</p>
        <p><strong>Date:</strong> ${data.timestamp}</p>
        <hr>
        <p>${data.body}</p>`;
      fetch(`/emails/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          read: true
        })
      });

      const replyButton = document.createElement('button');
      replyButton.textContent = 'Reply';
      replyButton.addEventListener('click', () => {
      compose_email();
      document.querySelector('#compose-recipients').value = data.sender;

      let subject = data.subject;
      if (!subject.startsWith('Re:')) {
      subject = 'Re: ' + subject;}
      document.querySelector('#compose-subject').value = subject;
      document.querySelector('#compose-body').value =
      `On ${data.timestamp} ${data.sender} wrote:\n${data.body}`;});
      emailsView.append(replyButton);

      if (mailbox !== 'sent') {
        const button = document.createElement('button');

        if (data.archived) {
          button.textContent = 'Unarchive';
        } else {
          button.textContent = 'Archive';
        }

        button.addEventListener('click', () => {
          fetch(`/emails/${id}`, {
            method: 'PUT',
            body: JSON.stringify({
              archived: !data.archived
            })
          })
          .then(() => {
            load_mailbox('inbox');
          });
        });

        emailsView.append(button);
      }
    });
}