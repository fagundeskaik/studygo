import { AppPage } from "@/components/studygo";
export default async function Page({params}:{params:Promise<{id:string}>}) { const {id}=await params; return <AppPage section="pagamento" paymentId={id}/>; }
