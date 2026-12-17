<script setup>
import { ref } from 'vue'
const username = ref('')
const userEmail = ref('')
const userPassword = ref('')
const message = ref('')
const isLoading = ref(false)

async function Register(){
console.log("Wywołano rejestrację")
message.value = ''
isLoading.value = true
try{

    const response = await fetch('/api/users/register',{
        
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username.value,
                password: userPassword.value,
                email: userEmail.value
            })
        })
    
        const data = await response.json()
        console.log(response.status)
        console.log(data)

        if(response.ok)
        {
            message.value = data.message
        }
        else if(data.errors)
        {
            message.value = data.errors.map(e=>e.msg).join(' ')
        }
        else{
            message.value = data.error
        }
}
catch(error){
    console.error(error)
    message.value = "Nie udało się połączyć z serverem"
}finally{
    isLoading.value = false
}
}
</script>
<template>
    <div>
        
        <form @submit.prevent="Register">

            <h2>Register</h2>
            <p class="message">{{ message }}</p>
            <label>Podaj nick:<input v-model.trim="username" type="text" required></label>

            <label>Podaj email:<input v-model.trim="userEmail" type="email" required></label>

            <label>Podaj hasło:<input v-model="userPassword" type="password" required></label>

            <button class="button" type="submit" :disabled="isLoading">Zarejestruj</button>
        </form>

        <p class="toRegister">
            Masz konto? <RouterLink class="toRegisterlink" to="/login">Zaloguj się.</RouterLink>
        </p>
    </div>
</template>

<style scoped>
div{
    display: flex;
    height: 100%;

    flex-direction: column;
    justify-content: center;
    align-items: center;
    background-color:rgb(116, 59, 207) ;
}

form{
    height: 30rem;
    width: 22rem;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 20px;
    border: 1px solid black;
    border-radius: 20px;
    padding: 20px;
    background: white;
    padding-right: 2rem;
    padding-left: 2rem;
}

label,input,h2,p{
    color: gray;
    font-family:Comic Sans MS, Comic Sans, cursive;
}

button:hover{
    transition: 0.3s ease;
    box-shadow: 0 0 0 3px rgb(116, 59, 207);
}

input{
    width: 100%;
    padding: 12px;
    margin: 10px 0;
    box-sizing: border-box;

}

.button {
  background-color: rgb(116, 59, 207) ;
  font-family:Comic Sans MS, Comic Sans, cursive;
  border-radius: 15px;
  color: white;
  padding: 15px 32px;
  text-align: center;
  text-decoration: none;
  display: inline-block;
  font-size: 16px;
  cursor: pointer;
  border: 2px white solid;
}

.toRegister{
    color: white;
}

.toRegisterlink{
    color:rgb(233, 209, 255);
}
.message {
    min-height: 2rem;
    margin: 0;
    color: red;
    text-align: center;
    font-size: 12px;
}
</style>


